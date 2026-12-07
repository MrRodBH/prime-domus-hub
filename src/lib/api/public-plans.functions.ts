import { createServerFn } from "@tanstack/react-start";
import { toPublicPlans, type PublicPlan } from "@/lib/public-plans";

/** Public, tenant-independent: active plans with visitor-safe fields only. */
export const listPublicPlans = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicPlan[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("commercial_plans")
      .select("code,name,description,status,sort_order,metadata")
      .eq("status", "active");
    if (error) {
      console.error("listPublicPlans failed", error.message);
      throw new Error("Não foi possível carregar os planos agora.");
    }
    return toPublicPlans(data ?? []);
  },
);
