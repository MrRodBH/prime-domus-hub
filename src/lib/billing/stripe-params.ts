// Pure builders/readers for the Stripe REST API, kept apart from I/O so they are testable.
import type {
  CheckoutInput,
  CheckoutSession,
  NormalizedBillingEvent,
  NormalizedBillingEventType,
  RecurringPriceInput,
} from "./billing-provider";

export type FormValue = string | number | boolean | FormValue[] | { [key: string]: FormValue };

/** Stripe's bracketed form encoding: a[b][0]=c. */
export function encodeForm(params: Record<string, FormValue>): string {
  const pairs: string[] = [];
  const walk = (key: string, value: FormValue) => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => walk(`${key}[${index}]`, item));
    } else if (typeof value === "object") {
      for (const [child, item] of Object.entries(value)) walk(`${key}[${child}]`, item);
    } else {
      pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
  };
  for (const [key, value] of Object.entries(params)) walk(key, value);
  return pairs.join("&");
}

export function productId(planId: string): string {
  return `realone_plan_${planId.replace(/-/g, "")}`;
}

export function priceParams(input: RecurringPriceInput): Record<string, FormValue> {
  return {
    product: productId(input.planId),
    currency: input.currency.toLowerCase(),
    unit_amount: input.unitAmountMinor,
    recurring: { interval: "month", interval_count: 1 },
    metadata: { plan_price_id: input.planPriceId },
  };
}

/** Monthly subscription for a server-chosen price; the visitor never supplies amounts or ids. */
export function checkoutParams(input: CheckoutInput): Record<string, FormValue> {
  return {
    mode: "subscription",
    line_items: [{ price: input.priceRef, quantity: 1 }],
    customer_email: input.customerEmail,
    client_reference_id: input.reference,
    locale: "pt-BR",
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    metadata: { adhesion_protocol: input.protocol },
    subscription_data: { metadata: { adhesion_protocol: input.protocol } },
  };
}

export function readCheckoutSession(raw: Record<string, unknown>): CheckoutSession {
  const status = raw["status"];
  const payment = raw["payment_status"];
  const paid = status === "complete" && (payment === "paid" || payment === "no_payment_required");
  const url = raw["url"];
  return {
    ref: String(raw["id"] ?? ""),
    url: typeof url === "string" ? url : null,
    state: paid ? "paid" : status === "open" ? "open" : "closed",
    customerRef: ref(raw["customer"]),
    subscriptionRef: ref(raw["subscription"]),
  };
}

/** Stripe sends either an id or an expanded object. */
function ref(value: unknown): string | null {
  if (typeof value === "string" && value) return value;
  if (value && typeof value === "object") {
    const id = (value as Record<string, unknown>)["id"];
    if (typeof id === "string" && id) return id;
  }
  return null;
}

const SIGNATURE_TOLERANCE_SECONDS = 300;

function hex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function stripeSignature(secret: string, timestamp: number, rawBody: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${rawBody}`)));
}

/** Stripe-Signature: t=<unix>,v1=<hmac>. Rejects a wrong signature and a timestamp outside the window. */
export async function verifyStripeSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds: number,
): Promise<boolean> {
  if (!header || !secret) return false;
  let timestamp: number | null = null;
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const [name, value] = part.trim().split("=");
    if (name === "t" && value && /^\d+$/.test(value)) timestamp = Number(value);
    if (name === "v1" && value) signatures.push(value);
  }
  if (timestamp === null || signatures.length === 0) return false;
  if (Math.abs(nowSeconds - timestamp) > SIGNATURE_TOLERANCE_SECONDS) return false;
  const expected = await stripeSignature(secret, timestamp, rawBody);
  return signatures.some((signature) => sameText(signature, expected));
}

const EVENT_TYPES: Record<string, NormalizedBillingEventType> = {
  "checkout.session.completed": "CheckoutCompleted",
  "checkout.session.async_payment_succeeded": "CheckoutCompleted",
  "customer.subscription.created": "SubscriptionCreated",
  "customer.subscription.updated": "SubscriptionUpdated",
  "customer.subscription.deleted": "SubscriptionCanceled",
  "invoice.paid": "InvoicePaid",
  "invoice.payment_failed": "InvoicePaymentFailed",
  "customer.subscription.trial_will_end": "TrialEnding",
  "charge.refunded": "ChargeRefunded",
};

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

/** Converts a verified Stripe event; null when it is not an event at all. */
export function normalizeStripeEvent(raw: unknown): NormalizedBillingEvent | null {
  const event = record(raw);
  const id = event["id"];
  const providerType = event["type"];
  if (typeof id !== "string" || !id || typeof providerType !== "string") return null;
  const type = EVENT_TYPES[providerType] ?? "Unknown";
  const object = record(record(event["data"])["object"]);
  const created = event["created"];
  const base: NormalizedBillingEvent = {
    id,
    type,
    providerType,
    occurredAt: typeof created === "number" ? new Date(created * 1000).toISOString() : null,
    reference: null,
    checkoutRef: null,
    customerRef: ref(object["customer"]),
    subscriptionRef: null,
    paid: false,
  };
  if (type === "CheckoutCompleted") {
    const session = readCheckoutSession(object);
    const reference = object["client_reference_id"];
    return {
      ...base,
      reference: typeof reference === "string" && reference ? reference : null,
      checkoutRef: session.ref || null,
      subscriptionRef: session.subscriptionRef,
      paid: session.state === "paid",
    };
  }
  if (type === "InvoicePaid" || type === "InvoicePaymentFailed") {
    const parent = record(record(object["parent"])["subscription_details"]);
    return { ...base, subscriptionRef: ref(object["subscription"]) ?? ref(parent["subscription"]) };
  }
  if (type.startsWith("Subscription") || type === "TrialEnding") {
    return { ...base, subscriptionRef: ref(object["id"]) };
  }
  return base;
}
