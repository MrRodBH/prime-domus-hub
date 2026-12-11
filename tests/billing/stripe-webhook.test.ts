import { expect, test } from "bun:test";
import { subscriptionStatusFor } from "../../src/lib/billing/billing-provider";
import { normalizeStripeEvent, stripeSignature, verifyStripeSignature } from "../../src/lib/billing/stripe-params";

const secret = "whsec_test_secret";
const body = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
const now = 1_800_000_000;

test("aviso de pagamento sem assinatura válida é rejeitado", async () => {
  const good = `t=${now},v1=${await stripeSignature(secret, now, body)}`;
  expect(await verifyStripeSignature(body, good, secret, now)).toBe(true);
  expect(await verifyStripeSignature(body, null, secret, now)).toBe(false);
  expect(await verifyStripeSignature(body, `t=${now},v1=${"0".repeat(64)}`, secret, now)).toBe(false);
  expect(await verifyStripeSignature(`${body} `, good, secret, now)).toBe(false);
  expect(await verifyStripeSignature(body, good, "whsec_other", now)).toBe(false);
});

test("aviso de pagamento fora da janela de 5 minutos é rejeitado", async () => {
  const header = `t=${now},v1=${await stripeSignature(secret, now, body)}`;
  expect(await verifyStripeSignature(body, header, secret, now + 299)).toBe(true);
  expect(await verifyStripeSignature(body, header, secret, now + 301)).toBe(false);
});

test("pagamento concluído identifica a adesão, a sessão e a assinatura", () => {
  const event = normalizeStripeEvent({
    id: "evt_1",
    type: "checkout.session.completed",
    created: 1_800_000_000,
    data: {
      object: {
        id: "cs_1",
        status: "complete",
        payment_status: "paid",
        client_reference_id: "adhesion-id",
        customer: "cus_1",
        subscription: "sub_1",
      },
    },
  });
  expect(event).toMatchObject({
    type: "CheckoutCompleted",
    paid: true,
    reference: "adhesion-id",
    checkoutRef: "cs_1",
    customerRef: "cus_1",
    subscriptionRef: "sub_1",
  });
});

test("sessão concluída sem pagamento confirmado não conta como paga", () => {
  const event = normalizeStripeEvent({
    id: "evt_2",
    type: "checkout.session.completed",
    data: { object: { id: "cs_2", status: "complete", payment_status: "unpaid", client_reference_id: "x" } },
  });
  expect(event?.paid).toBe(false);
});

test("mensalidade paga mantém ativa, falha deixa em atraso e cancelamento encerra a assinatura", () => {
  expect(subscriptionStatusFor("InvoicePaid")).toBe("active");
  expect(subscriptionStatusFor("InvoicePaymentFailed")).toBe("past_due");
  expect(subscriptionStatusFor("SubscriptionCanceled")).toBe("canceled");
  expect(subscriptionStatusFor("Unknown")).toBeNull();
  const failed = normalizeStripeEvent({
    id: "evt_3",
    type: "invoice.payment_failed",
    data: { object: { id: "in_1", parent: { subscription_details: { subscription: "sub_9" } } } },
  });
  expect(failed).toMatchObject({ type: "InvoicePaymentFailed", subscriptionRef: "sub_9" });
});
