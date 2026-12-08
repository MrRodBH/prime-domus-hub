CREATE TABLE public.lead_temperaturas (
  lead_id uuid PRIMARY KEY REFERENCES public.leads(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  temperatura text NOT NULL CHECK (temperatura IN ('quente','morno','frio')),
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lead_temperaturas_tenant_idx ON public.lead_temperaturas (tenant_id);
GRANT ALL ON public.lead_temperaturas TO service_role;
ALTER TABLE public.lead_temperaturas ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.lead_temperaturas IS 'Lead temperature chosen by the broker; service-role only, written by tenant-scoped CRM server functions.';