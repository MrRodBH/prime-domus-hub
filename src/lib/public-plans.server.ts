import { toPublicPlans, type PublicPlan } from "./public-plans";

/** Only the public catalogue projection; never tenant/customer records. */
export async function readPublicPlans(): Promise<PublicPlan[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("commercial_plans")
    .select("code,name,description,status,sort_order,metadata")
    .eq("status", "active");
  if (error) throw new Error("Não foi possível carregar os planos agora.");
  return toPublicPlans(data ?? []);
}