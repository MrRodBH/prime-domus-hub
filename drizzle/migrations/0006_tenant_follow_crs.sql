CREATE TABLE public.tenant_follow_semanas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  data_referencia date NOT NULL,
  arquivo_nome text NOT NULL DEFAULT '',
  enviado_por uuid,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, data_referencia)
);
CREATE TABLE public.tenant_follow_registros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  semana_id uuid NOT NULL REFERENCES public.tenant_follow_semanas(id) ON DELETE CASCADE,
  cliente text NOT NULL DEFAULT '',
  telefone text,
  visitas_confirmadas integer NOT NULL DEFAULT 0,
  observacao text,
  status text NOT NULL DEFAULT '',
  oferta text NOT NULL DEFAULT '',
  assinado boolean NOT NULL DEFAULT false,
  en_converteu text,
  ticket numeric NOT NULL DEFAULT 0,
  num_crs integer NOT NULL DEFAULT 1,
  mais_de_um_cr boolean NOT NULL DEFAULT false,
  corretor_nome text NOT NULL DEFAULT '',
  corretor_id uuid REFERENCES public.corretores(id) ON DELETE SET NULL,
  dias_expirar integer,
  imovel_url text,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tenant_follow_registros_semana_idx ON public.tenant_follow_registros (tenant_id, semana_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenant_follow_semanas, public.tenant_follow_registros TO authenticated;
GRANT ALL ON public.tenant_follow_semanas, public.tenant_follow_registros TO service_role;
ALTER TABLE public.tenant_follow_semanas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_follow_registros ENABLE ROW LEVEL SECURITY;
CREATE POLICY "follow semanas tenant admin all" ON public.tenant_follow_semanas FOR ALL TO authenticated
  USING (public.is_active_tenant_admin(tenant_id)) WITH CHECK (public.is_active_tenant_admin(tenant_id));
CREATE POLICY "follow registros tenant admin all" ON public.tenant_follow_registros FOR ALL TO authenticated
  USING (public.is_active_tenant_admin(tenant_id)) WITH CHECK (public.is_active_tenant_admin(tenant_id));