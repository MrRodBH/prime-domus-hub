CREATE TABLE public.commercial_adhesion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol text NOT NULL UNIQUE,
  plan_id uuid NOT NULL REFERENCES public.commercial_plans(id),
  plan_snapshot jsonb NOT NULL,
  person_type text NOT NULL CHECK (person_type IN ('pf','pj')),
  legal_name text NOT NULL,
  trade_name text,
  document text NOT NULL,
  creci text NOT NULL,
  creci_uf text NOT NULL,
  responsible_name text,
  responsible_cpf text,
  email text NOT NULL,
  whatsapp text NOT NULL,
  address jsonb NOT NULL,
  contract_version text NOT NULL,
  contract_text text NOT NULL,
  contract_sha256 text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  accepted_ip text,
  accepted_user_agent text,
  status text NOT NULL DEFAULT 'awaiting_payment' CHECK (status IN ('awaiting_payment','paid','cancelled','expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX commercial_adhesion_requests_plan_id_idx ON public.commercial_adhesion_requests (plan_id);
CREATE INDEX commercial_adhesion_requests_status_idx ON public.commercial_adhesion_requests (status, created_at DESC);
CREATE INDEX commercial_adhesion_requests_document_idx ON public.commercial_adhesion_requests (document);

GRANT ALL ON public.commercial_adhesion_requests TO service_role;
ALTER TABLE public.commercial_adhesion_requests ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.commercial_adhesion_protect_acceptance()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.protocol IS DISTINCT FROM OLD.protocol
     OR NEW.plan_id IS DISTINCT FROM OLD.plan_id
     OR NEW.plan_snapshot IS DISTINCT FROM OLD.plan_snapshot
     OR NEW.person_type IS DISTINCT FROM OLD.person_type
     OR NEW.legal_name IS DISTINCT FROM OLD.legal_name
     OR NEW.document IS DISTINCT FROM OLD.document
     OR NEW.creci IS DISTINCT FROM OLD.creci
     OR NEW.creci_uf IS DISTINCT FROM OLD.creci_uf
     OR NEW.contract_version IS DISTINCT FROM OLD.contract_version
     OR NEW.contract_text IS DISTINCT FROM OLD.contract_text
     OR NEW.contract_sha256 IS DISTINCT FROM OLD.contract_sha256
     OR NEW.accepted_at IS DISTINCT FROM OLD.accepted_at
     OR NEW.accepted_ip IS DISTINCT FROM OLD.accepted_ip
     OR NEW.accepted_user_agent IS DISTINCT FROM OLD.accepted_user_agent THEN
    RAISE EXCEPTION 'commercial_adhesion_acceptance_immutable';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER commercial_adhesion_protect_acceptance
BEFORE UPDATE ON public.commercial_adhesion_requests
FOR EACH ROW EXECUTE FUNCTION public.commercial_adhesion_protect_acceptance();