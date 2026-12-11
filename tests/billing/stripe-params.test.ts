import { expect, test } from "bun:test";
import { safeReturnOrigin } from "../../src/lib/billing/billing-provider";
import { checkoutParams, encodeForm, priceParams, readCheckoutSession } from "../../src/lib/billing/stripe-params";

const input = {
  priceRef: "price_123",
  customerEmail: "maria@example.com",
  reference: "adhesion-id",
  protocol: "RO-20261207-ABC234",
  successUrl: "https://realone.com.br/pagamento?protocolo=X&retorno=sucesso",
  cancelUrl: "https://realone.com.br/pagamento?protocolo=X&retorno=cancelado",
};

test("o pagamento é uma assinatura mensal com o preço definido pelo servidor", () => {
  const params = checkoutParams(input);
  expect(params["mode"]).toBe("subscription");
  expect(params["line_items"]).toEqual([{ price: "price_123", quantity: 1 }]);
  expect(params["client_reference_id"]).toBe("adhesion-id");
  expect(JSON.stringify(params)).not.toContain("unit_amount");
  const body = decodeURIComponent(encodeForm(params));
  expect(body).toContain("line_items[0][price]=price_123");
  expect(body).toContain("subscription_data[metadata][adhesion_protocol]=RO-20261207-ABC234");
});

test("o preço do plano é mensal, em reais, pelo valor do plano", () => {
  const params = priceParams({ planId: "aa-bb", planName: "Básico", planPriceId: "pp", currency: "BRL", unitAmountMinor: 9700 });
  expect(params["currency"]).toBe("brl");
  expect(params["unit_amount"]).toBe(9700);
  expect(params["recurring"]).toEqual({ interval: "month", interval_count: 1 });
  expect(params["product"]).toBe("realone_plan_aabb");
});

test("só conta como pago quando a Stripe concluiu a sessão com pagamento confirmado", () => {
  expect(readCheckoutSession({ id: "cs", status: "complete", payment_status: "paid" }).state).toBe("paid");
  expect(readCheckoutSession({ id: "cs", status: "open", payment_status: "unpaid", url: "https://x" }).state).toBe("open");
  expect(readCheckoutSession({ id: "cs", status: "complete", payment_status: "unpaid" }).state).toBe("closed");
  expect(readCheckoutSession({ id: "cs", status: "expired", payment_status: "unpaid" }).state).toBe("closed");
});

test("o retorno do pagamento só volta para endereços da própria plataforma", () => {
  const fallback = "https://realone.com.br";
  expect(safeReturnOrigin("https://www.realone.com.br", fallback)).toBe("https://www.realone.com.br");
  expect(safeReturnOrigin("http://localhost:8080", fallback)).toBe("http://localhost:8080");
  expect(safeReturnOrigin("https://evil.example.com", fallback)).toBe(fallback);
  expect(safeReturnOrigin("http://realone.com.br", fallback)).toBe(fallback);
  expect(safeReturnOrigin(null, fallback)).toBe(fallback);
});
