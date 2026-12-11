// Server-only: ingestion of provider payment notices (ADR-006): verify → normalize →
// idempotency ledger (provider, provider_event_id) → effect on the commercial domain.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { fulfillAdhesion, sha256Hex } from "@/lib/adhesion/fulfillment.server";
import { subscriptionStatusFor, type BillingProvider, type NormalizedBillingEvent } from "./billing-provider";
import { stripeProvider } from "./stripe-adapter.server";

const provider: BillingProvider = stripeProvider;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DONE = new Set(["processed", "ignored", "reconciled"]);

type Outcome = { status: "processed" | "ignored"; tenantId?: string; subscriptionId?: string; reason?: string };

async function apply(event: NormalizedBillingEvent): Promise<Outcome> {
  if (event.type === "CheckoutCompleted") {
    if (!event.paid) return { status: "ignored", reason: "not_paid" };
    if (!event.reference || !UUID.test(event.reference) || !event.checkoutRef) {
      return { status: "ignored", reason: "no_reference" };
    }
    const { data: adhesion, error } = await supabaseAdmin
      .from("commercial_adhesion_requests")
      .select("id,provider_checkout_ref")
      .eq("id", event.reference)
      .maybeSingle();
    if (error) throw new Error(`adhesion lookup failed: ${error.message}`);
    // Only the checkout we opened for this adhesion can pay it.
    if (!adhesion || adhesion.provider_checkout_ref !== event.checkoutRef) {
      return { status: "ignored", reason: "unknown_checkout" };
    }
    const { tenantId } = await fulfillAdhesion(adhesion.id, {
      customerRef: event.customerRef,
      subscriptionRef: event.subscriptionRef,
    });
    return { status: "processed", tenantId };
  }

  const status = subscriptionStatusFor(event.type);
  if (!status || !event.subscriptionRef) return { status: "ignored", reason: "no_effect" };
  const { data: mapping, error } = await supabaseAdmin
    .from("tenant_billing_provider_mappings")
    .select("tenant_id,subscription_id")
    .eq("provider_code", provider.code)
    .eq("provider_subscription_ref", event.subscriptionRef)
    .maybeSingle();
  if (error) throw new Error(`subscription mapping lookup failed: ${error.message}`);
  if (!mapping?.subscription_id) return { status: "ignored", reason: "unknown_subscription" };
  const now = new Date().toISOString();
  const update = await supabaseAdmin
    .from("tenant_subscriptions")
    .update({
      status,
      status_reason: status === "active" ? null : event.providerType,
      ...(status === "canceled" ? { canceled_at: now } : {}),
    })
    .eq("id", mapping.subscription_id);
  if (update.error) throw new Error(`subscription update failed: ${update.error.message}`);
  return { status: "processed", tenantId: mapping.tenant_id, subscriptionId: mapping.subscription_id };
}

async function transition(eventId: string, from: string | null, to: string, reason?: string) {
  await supabaseAdmin
    .from("billing_event_transitions")
    .insert({ billing_event_id: eventId, from_status: from, to_status: to, reason: reason ?? null });
}

/** Returns the HTTP status for the provider: 401 unauthentic, 200 done or duplicate, 500 retry later. */
export async function ingestProviderWebhook(rawBody: string, signature: string | null): Promise<number> {
  const event = await provider.parseWebhook(rawBody, signature);
  if (!event) return 401;

  let eventId: string;
  const inserted = await supabaseAdmin
    .from("billing_events")
    .insert({
      provider_code: provider.code,
      provider_event_id: event.id,
      event_type: event.type,
      processing_status: "verified",
      occurred_at: event.occurredAt,
      idempotency_key: `${provider.code}:${event.id}`,
      payload_hash: await sha256Hex(rawBody),
      // References only: no names, e-mails, card data or amounts.
      payload_sanitized: {
        providerType: event.providerType,
        reference: event.reference,
        checkoutRef: event.checkoutRef,
        subscriptionRef: event.subscriptionRef,
      },
    })
    .select("id")
    .single();
  if (inserted.error) {
    if (inserted.error.code !== "23505") throw new Error(`billing event insert failed: ${inserted.error.message}`);
    const { data: existing } = await supabaseAdmin
      .from("billing_events")
      .select("id,processing_status")
      .eq("provider_code", provider.code)
      .eq("provider_event_id", event.id)
      .maybeSingle();
    if (!existing) return 500;
    if (DONE.has(existing.processing_status)) return 200; // duplicate: no-op
    eventId = existing.id;
  } else {
    eventId = inserted.data.id;
    await transition(eventId, null, "verified");
  }

  try {
    const outcome = await apply(event);
    await supabaseAdmin
      .from("billing_events")
      .update({
        processing_status: outcome.status,
        processed_at: new Date().toISOString(),
        error_code: outcome.reason ?? null,
        error_message: null,
        ...(outcome.tenantId ? { tenant_id: outcome.tenantId } : {}),
        ...(outcome.subscriptionId ? { subscription_id: outcome.subscriptionId } : {}),
      })
      .eq("id", eventId);
    await transition(eventId, "verified", outcome.status, outcome.reason);
    return 200;
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "unknown";
    console.error("billing event failed", event.type, message);
    await supabaseAdmin
      .from("billing_events")
      .update({ processing_status: "failed", error_code: "processing_failed", error_message: message.slice(0, 500) })
      .eq("id", eventId);
    await transition(eventId, "verified", "failed", "processing_failed");
    return 500;
  }
}
