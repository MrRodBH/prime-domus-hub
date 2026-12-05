DO $mig$
DECLARE _def text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO _def FROM pg_proc p
  WHERE p.proname = 'transition_tenant_domain' AND p.pronamespace = 'public'::regnamespace;
  _def := replace(_def,
    '(_to_status <> ''removal_pending'' and (_domain.resume_state is null or _domain.resume_state <> _to_status))',
    '(_to_status <> ''removal_pending'' and (_domain.resume_state is null or (_domain.resume_state <> _to_status and not (_to_status = ''pending_cloudflare_provisioning'' and _domain.resume_state in (''active'', ''degraded'', ''pending_ssl'')))))');
  IF position('pending_ssl'')))))' in _def) = 0 THEN
    RAISE EXCEPTION 'transition_tenant_domain patch did not apply';
  END IF;
  EXECUTE _def;
END $mig$;