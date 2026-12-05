CREATE TABLE public.tenant_ai_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  feature text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tenant_ai_usage_tenant_created_idx ON public.tenant_ai_usage(tenant_id, created_at);
REVOKE ALL ON public.tenant_ai_usage FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.tenant_ai_usage TO service_role;
ALTER TABLE public.tenant_ai_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.save_super_onboarding_plan(p_actor uuid, p_data jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public, pg_temp AS $$
DECLARE
  old_row public.commercial_plans%ROWTYPE;
  plan_id uuid := (p_data->>'id')::uuid;
  expected timestamptz := (p_data->>'expectedUpdatedAt')::timestamptz;
  details jsonb;
BEGIN
  PERFORM 1 FROM public.user_roles WHERE user_id=p_actor AND role='super_admin' FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'onboarding_forbidden'; END IF;
  IF jsonb_typeof(p_data) <> 'object' OR p_data->>'code' !~ '^[a-z][a-z0-9_]{1,63}$'
     OR length(coalesce(p_data->>'name','')) NOT BETWEEN 1 AND 200
     OR p_data->>'status' NOT IN ('draft','active','archived')
     OR jsonb_typeof(p_data->'features') <> 'array'
     OR (p_data->>'monthlyPriceCents')::bigint NOT BETWEEN 0 AND 100000000
     OR (p_data->>'propertyLimit')::integer NOT BETWEEN 0 AND 1000000
     OR coalesce((p_data->>'userLimit')::integer,0) NOT BETWEEN 0 AND 100000
  THEN RAISE EXCEPTION 'onboarding_invalid'; END IF;
  details := jsonb_build_object('monthlyPriceCents',p_data->'monthlyPriceCents',
    'propertyLimit',p_data->'propertyLimit','userLimit',p_data->'userLimit',
    'videoPolicy','1 vídeo de até 1 minuto por imóvel, somente via link (YouTube/Vimeo)',
    'features',p_data->'features','portal',p_data->>'portal','productId',p_data->>'productId');
  SELECT * INTO old_row FROM public.commercial_plans WHERE id=plan_id FOR UPDATE;
  IF FOUND THEN
    IF expected IS NULL OR old_row.updated_at IS DISTINCT FROM expected OR old_row.code <> p_data->>'code'
    THEN RAISE EXCEPTION 'onboarding_conflict'; END IF;
    UPDATE public.commercial_plans SET name=p_data->>'name',description=p_data->>'description',
      status=p_data->>'status',metadata=coalesce(metadata,'{}') || jsonb_build_object('onboarding',details),
      updated_at=clock_timestamp() WHERE id=plan_id;
  ELSE
    IF expected IS NOT NULL THEN RAISE EXCEPTION 'onboarding_conflict'; END IF;
    INSERT INTO public.commercial_plans(id,code,name,description,status,metadata)
    VALUES(plan_id,p_data->>'code',p_data->>'name',p_data->>'description',p_data->>'status',jsonb_build_object('onboarding',details));
  END IF;
  INSERT INTO public.commercial_plan_audit(actor_user_id,action,plan_id,changes)
    VALUES(p_actor,'super_onboarding_plan_saved',plan_id,jsonb_build_object('code',p_data->>'code','status',p_data->>'status'));
  RETURN jsonb_build_object('saved',true);
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'onboarding_conflict';
END $$;
REVOKE ALL ON FUNCTION public.save_super_onboarding_plan(uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_super_onboarding_plan(uuid,jsonb) TO service_role;