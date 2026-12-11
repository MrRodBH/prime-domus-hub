ALTER TABLE public.commercial_adhesion_requests
  ADD COLUMN provider_code text REFERENCES public.billing_provider_definitions(code),
  ADD COLUMN provider_checkout_ref text,
  ADD COLUMN plan_price_id uuid REFERENCES public.commercial_plan_prices(id),
  ADD COLUMN checkout_created_at timestamptz,
  ADD COLUMN paid_at timestamptz;

CREATE UNIQUE INDEX commercial_adhesion_requests_checkout_ref_uq
  ON public.commercial_adhesion_requests (provider_code, provider_checkout_ref)
  WHERE provider_checkout_ref IS NOT NULL;
CREATE INDEX commercial_adhesion_requests_plan_price_id_idx
  ON public.commercial_adhesion_requests (plan_price_id);