import { createServerFn } from "@tanstack/react-start";
import type { PublicPlan } from "@/lib/public-plans";

/** Public, tenant-independent: active plans with visitor-safe fields only. */
export const listPublicPlans = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicPlan[]> => {
    const { readPublicPlans } = await import("@/lib/public-plans.server");
    return readPublicPlans();
  },
);
