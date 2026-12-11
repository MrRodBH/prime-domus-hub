create or replace function public.dca02_reclaim_absent_domain_provider_binding(
  _tenant_id uuid,
  _domain_id uuid,
  _expected_generation bigint,
  _expected_lock_version bigint,
  _provider_account_id uuid,
  _zone_id text,
  _absent_custom_hostname_id text,
  _provisioning_key text
) returns setof public.domain_provider_bindings
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  _domain public.tenant_domains%rowtype;
  _provider public.domain_provider_accounts%rowtype;
  _binding public.domain_provider_bindings%rowtype;
begin
  if _provisioning_key !~ '^[0-9a-f]{64}$'
     or _zone_id !~ '^[A-Za-z0-9_-]{8,64}$'
     or _absent_custom_hostname_id !~ '^[A-Za-z0-9_-]{8,64}$' then
    raise exception using errcode = '22023', message = 'dca02_provider_reclaim_input_invalid';
  end if;

  select * into _domain
  from public.tenant_domains
  where id = _domain_id and tenant_id = _tenant_id
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'dca02_domain_not_found';
  end if;
  if _domain.generation <> _expected_generation
     or _domain.lock_version <> _expected_lock_version
     or _domain.status <> 'pending_cloudflare_provisioning'
     or _domain.execution_mode <> 'api_automated'
     or not public.dca01_hostname_reservation_valid(_domain.id) then
    raise exception using errcode = '40001', message = 'dca02_provider_reclaim_domain_state_conflict';
  end if;

  select * into _provider
  from public.domain_provider_accounts
  where id = _provider_account_id and provider_code = 'cloudflare' and enabled
  for share;
  if not found
     or (_provider.capabilities -> 'zones' ->> _domain.registrable_domain) is distinct from _zone_id then
    raise exception using errcode = '22023', message = 'dca02_provider_reclaim_context_invalid';
  end if;

  select * into _binding
  from public.domain_provider_bindings
  where domain_id = _domain.id and tenant_id = _domain.tenant_id and generation = _domain.generation
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'dca02_provider_claim_missing';
  end if;
  if _binding.binding_state <> 'bound'
     or _binding.provider_account_id <> _provider_account_id
     or _binding.zone_id is distinct from _zone_id
     or _binding.custom_hostname_id is distinct from _absent_custom_hostname_id then
    raise exception using errcode = '40001', message = 'dca02_provider_reclaim_identity_conflict';
  end if;

  perform set_config('app.dca02_provider_binding_write', 'on', true);
  update public.domain_provider_bindings
  set custom_hostname_id = null,
      binding_state = 'claimed',
      identity_bound_at = null,
      provisioning_key = _provisioning_key,
      provider_status = null,
      ssl_status = null,
      provider_version = null,
      provider_detail_sanitized = jsonb_build_object(
        'reason', 'provider_object_absent_reclaimed',
        'previous_custom_hostname_id', _absent_custom_hostname_id
      ),
      observed_at = now(),
      updated_at = now()
  where id = _binding.id
  returning * into _binding;

  insert into public.domain_audit_events (
    tenant_id, domain_id, generation, actor_user_id, authority_origin,
    event_type, before_status, after_status, detail_sanitized
  ) values (
    _domain.tenant_id, _domain.id, _domain.generation, null, 'platform',
    'provider_binding_reclaimed_after_absence', _domain.status, _domain.status,
    jsonb_build_object(
      'provider_account_id', _provider_account_id,
      'zone_id', _zone_id,
      'previous_custom_hostname_id', _absent_custom_hostname_id
    )
  );

  return next _binding;
end;
$$;

revoke all on function public.dca02_reclaim_absent_domain_provider_binding(uuid,uuid,bigint,bigint,uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.dca02_reclaim_absent_domain_provider_binding(uuid,uuid,bigint,bigint,uuid,text,text,text) to service_role;