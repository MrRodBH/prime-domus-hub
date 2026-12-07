// Server-only Stripe adapter behind the BillingProvider boundary. Uses the REST API with
// fetch (runs on the Worker runtime without the Node SDK). Never import from components.
import {
  BillingProviderError,
  type BillingProvider,
  type CheckoutInput,
  type CheckoutSession,
  type RecurringPriceInput,
} from "./billing-provider";
import {
  checkoutParams,
  encodeForm,
  priceParams,
  productId,
  readCheckoutSession,
  type FormValue,
} from "./stripe-params";

const API = "https://api.stripe.com/v1";

async function call(
  method: "GET" | "POST",
  path: string,
  params?: Record<string, FormValue>,
  idempotencyKey?: string,
): Promise<Record<string, unknown>> {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new BillingProviderError("STRIPE_SECRET_KEY is not configured", "not_configured");
  const headers: Record<string, string> = { Authorization: `Bearer ${key}` };
  const init: RequestInit = { method, headers };
  if (method === "POST") {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
    init.body = encodeForm(params ?? {});
  }
  const response = await fetch(`${API}${path}`, init);
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const error = (body["error"] ?? {}) as Record<string, unknown>;
    throw new BillingProviderError(
      `stripe ${method} ${path.split("/")[1] ?? ""} ${response.status}: ${String(error["message"] ?? "unknown")}`,
      typeof error["code"] === "string" ? error["code"] : null,
    );
  }
  return body;
}

export const stripeProvider: BillingProvider = {
  code: "stripe",

  async ensureRecurringPrice(input: RecurringPriceInput): Promise<string> {
    try {
      await call("POST", "/products", { id: productId(input.planId), name: `Real One — ${input.planName}` });
    } catch (error) {
      if (!(error instanceof BillingProviderError) || error.code !== "resource_already_exists") throw error;
    }
    const price = await call("POST", "/prices", priceParams(input), `price-${input.planPriceId}`);
    return String(price["id"]);
  },

  async createCheckoutSession(input: CheckoutInput): Promise<CheckoutSession> {
    return readCheckoutSession(await call("POST", "/checkout/sessions", checkoutParams(input)));
  },

  async retrieveCheckoutSession(ref: string): Promise<CheckoutSession> {
    return readCheckoutSession(await call("GET", `/checkout/sessions/${encodeURIComponent(ref)}`));
  },
};
