import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AdhesionPayment, CheckoutStart } from "@/lib/billing/adhesion-checkout.server";

const protocolSchema = z.object({ protocol: z.string().trim().regex(/^RO-\d{8}-[A-Z0-9]{6}$/) });

/** Public: payment status of an adhesion, by protocol. Returns the plan and status only. */
export const getAdhesionPaymentStatus = createServerFn({ method: "GET" })
  .inputValidator((data) => protocolSchema.parse(data))
  .handler(async ({ data }): Promise<AdhesionPayment> => {
    const { getAdhesionPayment } = await import("@/lib/billing/adhesion-checkout.server");
    return getAdhesionPayment(data.protocol);
  });

/** Public: opens (or reopens) the provider payment page for an unpaid adhesion. */
export const openAdhesionCheckout = createServerFn({ method: "POST" })
  .inputValidator((data) => protocolSchema.parse(data))
  .handler(async ({ data }): Promise<CheckoutStart> => {
    const { startAdhesionCheckout } = await import("@/lib/billing/adhesion-checkout.server");
    return startAdhesionCheckout(data.protocol);
  });
