CREATE TABLE public.tenant_platform_addresses (
  tenant_id uuid PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  label text NOT NULL UNIQUE CHECK (label ~ '^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])$'),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.tenant_platform_addresses TO service_role;

ALTER TABLE public.tenant_platform_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service role manages platform addresses"
ON public.tenant_platform_addresses
FOR ALL TO service_role
USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.resolve_public_tenant_by_platform_label(_label text)
RETURNS TABLE(tenant_id uuid, tenant_slug text, tenant_name text, address_label text, authority_mode text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $$
  select t.id, t.slug, t.nome, a.label, 'platform_address'::text
  from public.tenant_platform_addresses a
  join public.tenants t on t.id = a.tenant_id
  where a.label = _label
    and t.status = 'ativo';
$$;

REVOKE ALL ON FUNCTION public.resolve_public_tenant_by_platform_label(text) FROM public;
GRANT EXECUTE ON FUNCTION public.resolve_public_tenant_by_platform_label(text) TO anon, authenticated, service_role;