// Direito ao domínio próprio da empresa conectada, lido do plano em vigor. Sem plano identificado, não há direito.
import { planMetadataHasOwnDomain, selectTenantPlan, type TenantPlanRow, type TenantSubscriptionRow } from "./plan-site-address";

export interface TenantOwnDomainPlan { planName: string | null; ownDomain: boolean }

export const OWN_DOMAIN_NOT_IN_PLAN = "O domínio próprio não faz parte do plano atual da sua empresa. Use o endereço pronto ou fale com o suporte para mudar de plano.";

export async function readTenantOwnDomainPlan(tenantId: string): Promise<TenantOwnDomainPlan> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const [subs, tenant, plans] = await Promise.all([
    db.from("tenant_subscriptions").select("plan_id,status,created_at").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(10),
    db.from("tenants").select("plano_codigo").eq("id", tenantId).maybeSingle(),
    db.from("commercial_plans").select("id,code,name,metadata"),
  ]);
  if (subs.error || tenant.error || plans.error) throw new Error("Não foi possível conferir o plano da sua empresa. Tente novamente.");
  const plan = selectTenantPlan(
    (subs.data ?? []) as TenantSubscriptionRow[],
    typeof tenant.data?.plano_codigo === "string" ? tenant.data.plano_codigo : null,
    (plans.data ?? []) as TenantPlanRow[],
  );
  return { planName: plan?.name ?? null, ownDomain: plan ? planMetadataHasOwnDomain(plan.metadata) : false };
}

export async function assertTenantOwnDomainPlan(tenantId: string): Promise<void> {
  if (!(await readTenantOwnDomainPlan(tenantId)).ownDomain) throw new Error(OWN_DOMAIN_NOT_IN_PLAN);
}
