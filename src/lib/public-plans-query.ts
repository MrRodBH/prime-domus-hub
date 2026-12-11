import { queryOptions } from "@tanstack/react-query";
import { listPublicPlans } from "@/lib/api/public-plans.functions";

/** Shared by the public plan list and the adhesion page. */
export const publicPlansQuery = queryOptions({
  queryKey: ["public-plans"],
  queryFn: () => listPublicPlans(),
});
