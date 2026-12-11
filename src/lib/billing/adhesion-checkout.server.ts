// Server-only: payment step of a plan adhesion. The amount always comes from the plan
// snapshot accepted in the contract; the visitor supplies only the adhesion protocol.
import { getRequest, getRequestIP } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { PLATFORM_PUBLIC_ORIGIN } from "@/lib/platform-landing";
import { rateLimit } from "@/lib/rate-limit.server";
import { safeReturnOrigin, type BillingProvider, type CheckoutSession } from "./billing-provider";
import { stripeProvider } from "./stripe-adapter.server";

const provider: BillingProvider = stripeProvider;
const CURRENCY = "BRL";

export type AdhesionPayment =
  | { found: false }
  | { found: true; protocol: string; planName: string; monthlyPriceCents: number | null; status: "awaiting_payment" | "paid" | "closed" };
export type CheckoutStart = { ok: true; url: string } | { ok: false; error: string; paid?: boolean };

const GENERIC = "Não foi possível abrir o pagamento agora. Tente novamente em instantes.";

type Adhesion = {
  id: string;
  protocol: string;
  plan_id: string;
  plan_snapshot: unknown;
  email: string;
  status: string;
  provider_checkout_ref: string | null;
};

function snapshot(row: Adhesion): { name: string; monthlyPriceCents: number | null } {
  const plan = (row.plan_snapshot ?? {}) as Record<string, unknown>;
  const cents = plan["monthlyPriceCents"];
  return {
    name: typeof plan["name"] === "string" ? plan["name"] : "Plano",
    monthlyPriceCents: typeof cents === "number" && Number.isInteger(cents) && cents > 0 ? cents : null,
  };
}

async function loadAdhesion(protocol: string): Promise<Adhesion | null> {
  const { data, error } = await supabaseAdmin
    .from("commercial_adhesion_requests")
    .select("id,protocol,plan_id,plan_snapshot,email,status,provider_checkout_ref")
    .eq("protocol", protocol)
    .maybeSingle();
  if (error) throw new Error(`adhesion lookup failed: ${error.message}`);
  return data;
}

async function limited(scope: string): Promise<boolean> {
  let ip = "unknown";
  try {
    ip = getRequest().headers.get("cf-connecting-ip") ?? getRequestIP({ xForwardedFor: true }) ?? ip;
  } catch {
    // no request scope
  }
  return !(await rateLimit({ scope, key: ip, limit: 20, windowSeconds: 600 })).allowed;
}

/** Internal plan price for the accepted amount, plus its provider price (created on first use). */
async function ensureProviderPrice(row: Adhesion, name: string, amount: number) {
  const prices = () =>
    supabaseAdmin
      .from("commercial_plan_prices")
      .select("id,unit_amount_minor")
      .eq("plan_id", row.plan_id)
      .eq("currency", CURRENCY)
      .eq("billing_interval", "month")
      .eq("interval_count", 1)
      .eq("status", "active")
      .maybeSingle();
  let { data: planPrice } = await prices();
  if (planPrice && planPrice.unit_amount_minor !== amount) {
    // The owner changed the monthly price: retire the old one, new adhesions use the new amount.
    await supabaseAdmin.from("commercial_plan_prices").update({ status: "archived" }).eq("id", planPrice.id);
    planPrice = null;
  }
  if (!planPrice) {
    const code = `plan_${row.plan_id.replace(/-/g, "")}_brl_month_${amount}`;
    const { error } = await supabaseAdmin.from("commercial_plan_prices").insert({
      plan_id: row.plan_id,
      code,
      currency: CURRENCY,
      unit_amount_minor: amount,
      billing_interval: "month",
      interval_count: 1,
      status: "active",
    });
    if (error && error.code !== "23505") throw new Error(`plan price insert failed: ${error.message}`);
    planPrice = (await prices()).data;
    if (!planPrice) throw new Error("plan price unavailable after insert");
  }

  const planPriceId = planPrice.id;
  const mapping = () =>
    supabaseAdmin
      .from("billing_plan_provider_prices")
      .select("provider_price_ref")
      .eq("plan_price_id", planPriceId)
      .eq("provider_code", provider.code)
      .eq("status", "enabled")
      .maybeSingle();
  const existing = (await mapping()).data;
  if (existing) return { planPriceId, priceRef: existing.provider_price_ref };

  const priceRef = await provider.ensureRecurringPrice({
    planId: row.plan_id,
    planName: name,
    planPriceId,
    currency: CURRENCY,
    unitAmountMinor: amount,
  });
  const { error } = await supabaseAdmin.from("billing_plan_provider_prices").insert({
    plan_price_id: planPriceId,
    provider_code: provider.code,
    provider_price_ref: priceRef,
    status: "enabled",
  });
  if (error && error.code !== "23505") throw new Error(`provider price insert failed: ${error.message}`);
  return { planPriceId, priceRef };
}

/** Payment confirmed by the provider: mark it, create the company and send the welcome e-mail. */
async function confirmPaid(row: Adhesion, session: CheckoutSession): Promise<void> {
  try {
    const { fulfillAdhesion } = await import("@/lib/adhesion/fulfillment.server");
    await fulfillAdhesion(row.id, { customerRef: session.customerRef, subscriptionRef: session.subscriptionRef });
  } catch (error) {
    // The payment notice from the provider retries this; the visitor still sees "paid".
    console.error("adhesion fulfillment failed", error instanceof Error ? error.message : "unknown");
  }
}

export async function startAdhesionCheckout(protocol: string, skipLimit = false): Promise<CheckoutStart> {
  try {
    if (!skipLimit && (await limited("adhesion-checkout"))) {
      return { ok: false, error: "Muitas tentativas em pouco tempo. Aguarde alguns minutos." };
    }
    const row = await loadAdhesion(protocol);
    if (!row) return { ok: false, error: "Protocolo não encontrado." };
    if (row.status === "paid") return { ok: false, paid: true, error: "Este protocolo já está pago." };
    if (row.status !== "awaiting_payment") return { ok: false, error: "Esta adesão não está mais disponível." };

    if (row.provider_checkout_ref) {
      const current = await provider.retrieveCheckoutSession(row.provider_checkout_ref);
      if (current.state === "paid") {
        await confirmPaid(row, current);
        return { ok: false, paid: true, error: "Este protocolo já está pago." };
      }
      if (current.state === "open" && current.url) return { ok: true, url: current.url };
    }

    const { name, monthlyPriceCents } = snapshot(row);
    if (!monthlyPriceCents) return { ok: false, error: "Este plano não tem mensalidade definida." };
    const { planPriceId, priceRef } = await ensureProviderPrice(row, name, monthlyPriceCents);

    let origin: string | null = null;
    try {
      origin = getRequest().headers.get("origin");
    } catch {
      // no request scope
    }
    const back = `${safeReturnOrigin(origin, PLATFORM_PUBLIC_ORIGIN)}/pagamento?protocolo=${encodeURIComponent(row.protocol)}`;
    const session = await provider.createCheckoutSession({
      priceRef,
      customerEmail: row.email,
      reference: row.id,
      protocol: row.protocol,
      successUrl: `${back}&retorno=sucesso`,
      cancelUrl: `${back}&retorno=cancelado`,
    });
    if (!session.url) throw new Error("checkout session without url");
    const { error } = await supabaseAdmin
      .from("commercial_adhesion_requests")
      .update({
        provider_code: provider.code,
        provider_checkout_ref: session.ref,
        plan_price_id: planPriceId,
        checkout_created_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    if (error) throw new Error(`adhesion checkout save failed: ${error.message}`);
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("startAdhesionCheckout failed", error instanceof Error ? error.message : "unknown");
    return { ok: false, error: GENERIC };
  }
}

/** Reads the adhesion and, while unpaid, asks the provider whether the checkout was paid. */
export async function getAdhesionPayment(protocol: string): Promise<AdhesionPayment> {
  if (await limited("adhesion-status")) return { found: false };
  const row = await loadAdhesion(protocol);
  if (!row) return { found: false };
  let status: "awaiting_payment" | "paid" | "closed" =
    row.status === "paid" ? "paid" : row.status === "awaiting_payment" ? "awaiting_payment" : "closed";
  if (status === "awaiting_payment" && row.provider_checkout_ref) {
    try {
      const session = await provider.retrieveCheckoutSession(row.provider_checkout_ref);
      if (session.state === "paid") {
        await confirmPaid(row, session);
        status = "paid";
      }
    } catch (error) {
      console.error("getAdhesionPayment provider check failed", error instanceof Error ? error.message : "unknown");
    }
  }
  return { found: true, protocol: row.protocol, ...snapshotFields(row), status };
}

function snapshotFields(row: Adhesion) {
  const { name, monthlyPriceCents } = snapshot(row);
  return { planName: name, monthlyPriceCents };
}
