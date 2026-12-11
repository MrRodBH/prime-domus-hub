import { expect, test } from "bun:test";
import { formatMonthlyPrice, toPublicPlans, type PlanRow } from "../../src/lib/public-plans";

const row = (over: Partial<PlanRow>, onboarding: Record<string, unknown>): PlanRow => ({
  code: "plan_x",
  name: "X",
  description: null,
  status: "active",
  sort_order: 0,
  metadata: { onboarding, internal: "segredo" },
  ...over,
});

test("somente planos ativos aparecem para o visitante, do mais barato ao mais caro", () => {
  const plans = toPublicPlans([
    row({ code: "b", name: "Avançado" }, { monthlyPriceCents: 39900, userLimit: 10 }),
    row({ code: "c", name: "Rascunho", status: "draft" }, { monthlyPriceCents: 100 }),
    row({ code: "d", name: "Arquivado", status: "archived" }, { monthlyPriceCents: 100 }),
    row({ code: "a", name: "Básico" }, { monthlyPriceCents: 9700, userLimit: 5, propertyLimit: 50, photoLimit: 20 }),
  ]);
  expect(plans.map((plan) => plan.name)).toEqual(["Básico", "Avançado"]);
  expect(plans[0]).toMatchObject({ userLimit: 5, propertyLimit: 50, photoLimit: 20, monthlyPriceCents: 9700 });
});

test("campos internos do plano nunca saem na lista pública", () => {
  const [plan] = toPublicPlans([row({}, { productId: "prod_1", portal: "p", monthlyPriceCents: 9700 })]);
  expect(Object.keys(plan ?? {}).sort()).toEqual(
    ["code", "description", "features", "monthlyPriceCents", "name", "photoLimit", "propertyLimit", "userLimit", "videoPolicy"],
  );
  expect(JSON.stringify(plan)).not.toContain("prod_1");
  expect(JSON.stringify(plan)).not.toContain("segredo");
});

test("mensalidade é exibida em reais", () => {
  expect(formatMonthlyPrice(9700).replace(/\s/g, " ")).toBe("R$ 97");
  expect(formatMonthlyPrice(39990).replace(/\s/g, " ")).toBe("R$ 399,90");
});
