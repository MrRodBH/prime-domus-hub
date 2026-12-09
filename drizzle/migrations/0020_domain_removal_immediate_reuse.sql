CREATE OR REPLACE FUNCTION public.transition_tenant_domain(_tenant_id uuid, _domain_id uuid, _expected_lock_version bigint, _from_status domain_activation_status, _to_status domain_activation_status, _actor_user_id uuid, _authority_origin text, _active_evidence jsonb, _failure_code text, _failure_detail_sanitized jsonb, _resume_state domain_activation_status)
 RETURNS SETOF tenant_domains
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  _domain public.tenant_domains%rowtype;
  _updated public.tenant_domains%rowtype;
  _next_resume public.domain_activation_status;
  _next_enabled boolean;
  _authority_mode text;
begin
  select * into _domain
  from public.tenant_domains
  where id = _domain_id and tenant_id = _tenant_id
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'dca01_domain_not_found';
  end if;
  if _domain.lock_version <> _expected_lock_version or _domain.status <> _from_status then
    raise exception using errcode = '40001', message = 'dca01_domain_version_conflict';
  end if;
  if not public.dca01_transition_allowed(_from_status, _to_status) then
    raise exception using errcode = '22023', message = 'dca01_transition_forbidden';
  end if;
  if _to_status = 'active' then
    if _from_status not in ('pending_ssl', 'degraded')
       or not public.dca01_active_evidence_complete(coalesce(_active_evidence, '{}'::jsonb))
       or not public.dca01_hostname_reservation_valid(_domain.id) then
      raise exception using errcode = '22023', message = 'dca01_active_predicate_incomplete';
    end if;
  end if;
  if _from_status = 'failed' then
    if _resume_state is distinct from _to_status
       or (_to_status <> 'removal_pending' and (_domain.resume_state is null or (_domain.resume_state <> _to_status and not (_to_status = 'pending_cloudflare_provisioning' and _domain.resume_state in ('active', 'degraded', 'pending_ssl'))))) then
      raise exception using errcode = '22023', message = 'dca01_explicit_recovery_target_required';
    end if;
  end if;

  if _to_status = 'failed' then
    if _resume_state is null or _resume_state <> _from_status or _resume_state in ('failed', 'revoked') then
      raise exception using errcode = '22023', message = 'dca01_failure_resume_state_invalid';
    end if;
    _next_resume := _resume_state;
  else
    _next_resume := null;
  end if;

  _next_enabled := case
    when _to_status in ('removal_pending', 'revoked') then false
    when _to_status = 'active' then true
    else _domain.enabled
  end;

  perform set_config('app.dca01_status_write', 'on', true);
  update public.tenant_domains
  set status = _to_status,
      enabled = _next_enabled,
      lock_version = lock_version + 1,
      failure_code = case when _to_status = 'failed' then _failure_code else null end,
      failure_detail_sanitized = case when _to_status = 'failed' then coalesce(_failure_detail_sanitized, '{}'::jsonb) else '{}'::jsonb end,
      resume_state = _next_resume,
      activated_at = case when _to_status = 'active' then coalesce(activated_at, now()) else activated_at end,
      revoked_at = case when _to_status = 'revoked' then now() else revoked_at end,
      -- A hostname that never served a site carries no takeover risk: it is reusable at once.
      -- A hostname that was once active keeps the 30-day quarantine.
      hostname_reusable_after = case
        when _to_status = 'revoked' and _domain.activated_at is null then now()
        when _to_status = 'revoked' then now() + interval '30 days'
        else hostname_reusable_after
      end,
      updated_at = now()
  where id = _domain.id
  returning * into _updated;

  select authority_mode into _authority_mode
  from public.domain_authority_control where singleton = true;
  if _authority_mode = 'tenant_domains' and _domain.hostname_kind = 'canonical' then
    perform set_config('app.dca01_projection_write', 'on', true);
    if _to_status = 'active' then
      update public.tenants set dominio_principal = _domain.normalized_hostname, updated_at = now()
      where id = _tenant_id;
    elsif _from_status = 'active' then
      update public.tenants set dominio_principal = null, updated_at = now()
      where id = _tenant_id and dominio_principal = _domain.normalized_hostname;
    end if;
  end if;

  insert into public.domain_audit_events (
    tenant_id, domain_id, generation, actor_user_id, authority_origin,
    event_type, before_status, after_status, detail_sanitized
  ) values (
    _tenant_id, _domain.id, _domain.generation, _actor_user_id, _authority_origin,
    'domain_status_transitioned', _from_status, _to_status,
    jsonb_build_object('lock_version_before', _expected_lock_version, 'lock_version_after', _updated.lock_version,
      'failure_code', case when _to_status = 'failed' then _failure_code else null end)
  );

  return next _updated;
end;
$function$;