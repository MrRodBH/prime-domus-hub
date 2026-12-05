import { expect, test } from "bun:test";
import { savePlanSchema } from "../../src/lib/onboarding/contracts";
const base = { id: crypto.randomUUID(), expectedUpdatedAt: null, code: "plano_basico", name: "Básico", description: "", status: "active", monthlyPriceCents: 9900, propertyLimit: 50, userLimit: 5, features: [], portal: "", productId: "" };
test("plano exige fotos por imóvel válidas", () => {
  expect(savePlanSchema.safeParse({ ...base, photoLimit: 20 }).success).toBe(true);
  expect(savePlanSchema.safeParse({ ...base, photoLimit: 0 }).success).toBe(false);
  expect(savePlanSchema.safeParse(base).success).toBe(false);
});
