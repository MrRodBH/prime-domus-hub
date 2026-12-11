// Public plan catalogue: only what a visitor may see of an active commercial plan.

export const PLANS_PATH = "/planos";

export type PublicPlan = {
  code: string;
  name: string;
  description: string;
  monthlyPriceCents: number | null;
  userLimit: number | null;
  propertyLimit: number | null;
  photoLimit: number | null;
  videoPolicy: string | null;
  features: string[];
};

export type PlanRow = {
  code: string;
  name: string;
  description: string | null;
  status: string;
  sort_order: number;
  metadata: unknown;
};

function positiveInt(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : null;
}

/** Keeps active plans only and drops every internal field (ids, product references). */
export function toPublicPlans(rows: readonly PlanRow[]): PublicPlan[] {
  return rows
    .filter((row) => row.status === "active")
    .map((row) => {
      const metadata = (row.metadata ?? {}) as Record<string, unknown>;
      const onboarding = (metadata["onboarding"] ?? {}) as Record<string, unknown>;
      const features = Array.isArray(onboarding["features"])
        ? onboarding["features"].filter((item): item is string => typeof item === "string")
        : [];
      const videoPolicy = onboarding["videoPolicy"];
      return {
        code: row.code,
        name: row.name,
        description: row.description ?? "",
        monthlyPriceCents: positiveInt(onboarding["monthlyPriceCents"]),
        userLimit: positiveInt(onboarding["userLimit"]),
        propertyLimit: positiveInt(onboarding["propertyLimit"]),
        photoLimit: positiveInt(onboarding["photoLimit"]),
        videoPolicy: typeof videoPolicy === "string" && videoPolicy ? videoPolicy : null,
        features,
        sortOrder: row.sort_order,
      };
    })
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        (a.monthlyPriceCents ?? Number.MAX_SAFE_INTEGER) -
          (b.monthlyPriceCents ?? Number.MAX_SAFE_INTEGER),
    )
    .map(({ sortOrder: _sortOrder, ...plan }) => plan);
}

export function formatMonthlyPrice(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
