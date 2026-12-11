CREATE TABLE public.tenant_onboarding_state (
  tenant_id uuid PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  team_reviewed_at timestamptz,
  team_reviewed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.tenant_onboarding_state TO service_role;
ALTER TABLE public.tenant_onboarding_state ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.tenant_onboarding_state IS 'Company first-steps progress; service-role only, written by tenant-scoped server functions.';