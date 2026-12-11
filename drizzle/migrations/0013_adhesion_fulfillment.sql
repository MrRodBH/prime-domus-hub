ALTER TABLE public.commercial_adhesion_requests
  ADD COLUMN IF NOT EXISTS tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS provisioned_at timestamptz,
  ADD COLUMN IF NOT EXISTS provider_customer_ref text,
  ADD COLUMN IF NOT EXISTS provider_subscription_ref text,
  ADD COLUMN IF NOT EXISTS contract_token_hash text,
  ADD COLUMN IF NOT EXISTS welcome_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS fulfillment_note text;

CREATE UNIQUE INDEX IF NOT EXISTS commercial_adhesion_requests_contract_token_key
  ON public.commercial_adhesion_requests(contract_token_hash) WHERE contract_token_hash IS NOT NULL;

CREATE OR REPLACE FUNCTION public.provision_adhesion_tenant(
  p_adhesion uuid, p_slug text, p_customer_ref text, p_subscription_ref text
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  a public.commercial_adhesion_requests%ROWTYPE;
  plan_code text;
  slug_try text;
  n int := 1;
  tid uuid;
  sub_id uuid;
  u auth.users%ROWTYPE;
  requester uuid;
  admin_name text;
  invitation uuid;
  admin_state text := 'invited';
  existing_confirmed boolean := false;
BEGIN
  SELECT * INTO a FROM public.commercial_adhesion_requests WHERE id = p_adhesion FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'adhesion_not_found'; END IF;
  IF a.status <> 'paid' THEN RAISE EXCEPTION 'adhesion_not_paid'; END IF;
  admin_name := left(btrim(coalesce(a.responsible_name, a.legal_name)), 160);

  IF a.tenant_id IS NOT NULL THEN
    SELECT s.invitation_id INTO invitation FROM public.tenant_initial_admin_setup s
      WHERE s.tenant_id = a.tenant_id AND s.activated_at IS NULL;
    SELECT EXISTS(SELECT 1 FROM auth.users x WHERE lower(x.email) = a.email AND x.email_confirmed_at IS NOT NULL)
      INTO existing_confirmed;
    RETURN jsonb_build_object('tenantId', a.tenant_id, 'created', false,
      'slug', (SELECT slug FROM public.tenants WHERE id = a.tenant_id),
      'adminState', CASE WHEN invitation IS NULL THEN 'unavailable' ELSE 'invited' END,
      'existingConfirmedAccount', existing_confirmed, 'administratorName', admin_name);
  END IF;

  IF p_slug IS NULL OR p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(p_slug) NOT BETWEEN 2 AND 55
  THEN RAISE EXCEPTION 'adhesion_slug_invalid'; END IF;
  SELECT code INTO plan_code FROM public.commercial_plans WHERE id = a.plan_id;
  IF plan_code IS NULL THEN RAISE EXCEPTION 'adhesion_plan_unavailable'; END IF;

  slug_try := p_slug;
  WHILE EXISTS (SELECT 1 FROM public.tenants WHERE slug = slug_try) LOOP
    n := n + 1;
    slug_try := p_slug || '-' || n;
  END LOOP;

  INSERT INTO public.tenants(slug, nome, status, operational_kind, plano_codigo, metadata)
  VALUES (slug_try, left(btrim(coalesce(nullif(btrim(a.trade_name), ''), a.legal_name)), 160), 'ativo', 'customer', plan_code,
    jsonb_build_object(
      'initial_setup', jsonb_build_object('source', 'sales_platform', 'reference', a.protocol, 'adhesion_id', a.id),
      'company_profile', jsonb_build_object(
        'personType', a.person_type,
        'legalName', a.legal_name,
        'tradeName', coalesce(a.trade_name, ''),
        'cnpj', CASE WHEN a.person_type = 'pj' THEN a.document ELSE '' END,
        'cpf', CASE WHEN a.person_type = 'pf' THEN a.document ELSE coalesce(a.responsible_cpf, '') END,
        'responsible', admin_name,
        'creci', a.creci, 'creciUf', a.creci_uf,
        'email', a.email, 'whatsapp', a.whatsapp, 'phone', '',
        'address', jsonb_build_object(
          'zip', coalesce(a.address->>'cep', ''), 'street', coalesce(a.address->>'street', ''),
          'number', coalesce(a.address->>'number', ''), 'complement', coalesce(a.address->>'complement', ''),
          'district', coalesce(a.address->>'district', ''), 'city', coalesce(a.address->>'city', ''),
          'region', coalesce(a.address->>'state', '')),
        'billingSame', true, 'billingAddress', NULL)))
  RETURNING id INTO tid;

  INSERT INTO public.tenant_subscriptions(tenant_id, plan_id, status, started_at, current_period_start, metadata)
  VALUES (tid, a.plan_id, 'active', now(), now(), jsonb_build_object('source', 'adhesion', 'protocol', a.protocol))
  RETURNING id INTO sub_id;

  IF a.provider_code IS NOT NULL THEN
    INSERT INTO public.tenant_billing_provider_mappings(tenant_id, provider_code, status, provider_customer_ref, provider_subscription_ref, subscription_id)
    VALUES (tid, a.provider_code, 'linked', p_customer_ref, p_subscription_ref, sub_id);
  END IF;

  -- First administrator: the e-mail given in the contract. The platform owner is the requester of record.
  SELECT r.user_id INTO requester FROM public.user_roles r WHERE r.role = 'super_admin' ORDER BY r.created_at, r.user_id LIMIT 1;
  IF (SELECT count(*) FROM auth.users x WHERE lower(x.email) = a.email) > 1 THEN
    admin_state := 'unavailable';
  ELSE
    SELECT * INTO u FROM auth.users x WHERE lower(x.email) = a.email;
    IF requester IS NULL OR (u.id IS NOT NULL AND EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id AND r.role = 'super_admin')) THEN
      admin_state := 'unavailable';
    END IF;
  END IF;
  IF admin_state = 'invited' THEN
    INSERT INTO public.tenant_initial_admin_setup(tenant_id, administrator_name, email, requested_by)
    VALUES (tid, admin_name, a.email, requester) RETURNING invitation_id INTO invitation;
    existing_confirmed := u.email_confirmed_at IS NOT NULL;
  END IF;

  INSERT INTO public.audit_log(tenant_id, action, entity, entity_id, after)
  VALUES (tid, 'adhesion_tenant_provisioned', 'tenants', tid::text,
    jsonb_build_object('protocol', a.protocol, 'planCode', plan_code, 'adminState', admin_state));

  UPDATE public.commercial_adhesion_requests
    SET tenant_id = tid, provisioned_at = now(),
        provider_customer_ref = p_customer_ref, provider_subscription_ref = p_subscription_ref
    WHERE id = a.id;

  RETURN jsonb_build_object('tenantId', tid, 'created', true, 'slug', slug_try, 'adminState', admin_state,
    'existingConfirmedAccount', existing_confirmed, 'administratorName', admin_name);
END $$;

REVOKE ALL ON FUNCTION public.provision_adhesion_tenant(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.provision_adhesion_tenant(uuid, text, text, text) TO service_role;