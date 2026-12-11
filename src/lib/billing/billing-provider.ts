// Provider-neutral billing contracts (ADR-006). No provider SDK types or names leak past
// this boundary: external ids stay opaque strings. Client-safe (pure).

export type RecurringPriceInput = {
  planId: string;
  planName: string;
  planPriceId: string;
  currency: string;
  unitAmountMinor: number;
};

export type CheckoutInput = {
  priceRef: string;
  customerEmail: string;
  /** Internal reference the provider echoes back (adhesion id). */
  reference: string;
  protocol: string;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutSession = {
  ref: string;
  url: string | null;
  /** open: still payable; paid: provider confirmed payment; closed: expired or abandoned. */
  state: "open" | "paid" | "closed";
  /** Opaque provider references of the payer and the recurring subscription, once known. */
  customerRef: string | null;
  subscriptionRef: string | null;
};

export type NormalizedBillingEventType =
  | "CheckoutCompleted"
  | "SubscriptionCreated"
  | "SubscriptionUpdated"
  | "SubscriptionCanceled"
  | "InvoicePaid"
  | "InvoicePaymentFailed"
  | "TrialEnding"
  | "ChargeRefunded"
  | "Unknown";

/** A verified provider event, converted before it reaches the commercial domain (ADR-006). */
export type NormalizedBillingEvent = {
  id: string;
  type: NormalizedBillingEventType;
  providerType: string;
  occurredAt: string | null;
  /** Our own reference echoed by the provider (adhesion id), when present. */
  reference: string | null;
  checkoutRef: string | null;
  customerRef: string | null;
  subscriptionRef: string | null;
  /** Only meaningful for CheckoutCompleted. */
  paid: boolean;
};

/** Status a recurring-subscription event leaves on our own subscription. */
export function subscriptionStatusFor(type: NormalizedBillingEventType): "active" | "past_due" | "canceled" | null {
  if (type === "InvoicePaid") return "active";
  if (type === "InvoicePaymentFailed") return "past_due";
  if (type === "SubscriptionCanceled") return "canceled";
  return null;
}

export interface BillingProvider {
  readonly code: string;
  ensureRecurringPrice(input: RecurringPriceInput): Promise<string>;
  createCheckoutSession(input: CheckoutInput): Promise<CheckoutSession>;
  retrieveCheckoutSession(ref: string): Promise<CheckoutSession>;
  /** Verifies the signature over the raw body; null when the request is not authentic. */
  parseWebhook(rawBody: string, signature: string | null): Promise<NormalizedBillingEvent | null>;
}

/** Thrown by adapters; `message` is for server logs only. */
export class BillingProviderError extends Error {
  constructor(
    message: string,
    readonly code: string | null = null,
  ) {
    super(message);
    this.name = "BillingProviderError";
  }
}

/** Only our own hosts may receive the visitor back from the payment page. */
export function safeReturnOrigin(origin: string | null | undefined, fallback: string): string {
  if (!origin) return fallback;
  try {
    const url = new URL(origin);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    const own =
      url.hostname === "realone.com.br" ||
      url.hostname.endsWith(".realone.com.br") ||
      url.hostname.endsWith(".lovable.app");
    if (local || (url.protocol === "https:" && own)) return url.origin;
  } catch {
    // fall through
  }
  return fallback;
}
