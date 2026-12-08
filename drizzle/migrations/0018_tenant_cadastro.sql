CREATE TABLE public.tenant_cadastro (
  tenant_id uuid PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  person_type text NOT NULL CHECK (person_type IN ('pf','pj')),
  legal_name text NOT NULL,
  trade_name text NOT NULL DEFAULT '',
  document text NOT NULL,
  creci text NOT NULL,
  creci_uf text NOT NULL,
  email text NOT NULL,
  whatsapp text NOT NULL,
  phone text NOT NULL DEFAULT '',
  responsible_name text NOT NULL DEFAULT '',
  address jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.tenant_cadastro TO service_role;
ALTER TABLE public.tenant_cadastro ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.tenant_cadastro IS 'Company/broker registration data; service-role only, read and written by tenant-scoped server functions.';