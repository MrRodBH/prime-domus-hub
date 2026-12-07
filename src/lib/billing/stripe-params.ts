// Pure builders/readers for the Stripe REST API, kept apart from I/O so they are testable.
import type { CheckoutInput, CheckoutSession, RecurringPriceInput } from "./billing-provider";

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
  };
}
