import { createFileRoute } from "@tanstack/react-router";

// Payment notices from Stripe. The caller is authenticated by the signature over the raw body.
export const Route = createFileRoute("/api/public/hooks/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawBody = await request.text();
        if (rawBody.length > 1_000_000) return new Response("payload too large", { status: 413 });
        try {
          const { ingestProviderWebhook } = await import("@/lib/billing/billing-events.server");
          const status = await ingestProviderWebhook(rawBody, request.headers.get("stripe-signature"));
          return new Response(status === 200 ? "ok" : status === 401 ? "invalid signature" : "retry", { status });
        } catch (cause) {
          console.error("stripe webhook failed", cause instanceof Error ? cause.message : "unknown");
          return new Response("retry", { status: 500 });
        }
      },
    },
  },
});
