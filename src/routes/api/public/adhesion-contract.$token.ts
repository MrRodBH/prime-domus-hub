import { createFileRoute } from "@tanstack/react-router";

// PDF copy of an accepted contract. The caller is authorised by the secret code sent only in
// the welcome e-mail (stored hashed); nothing is returned without it.
export const Route = createFileRoute("/api/public/adhesion-contract/$token")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const notFound = () => new Response("Contrato não encontrado.", { status: 404 });
        if (!/^[a-f0-9]{64}$/.test(params.token)) return notFound();
        const { rateLimit } = await import("@/lib/rate-limit.server");
        const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for") ?? "unknown";
        if (!(await rateLimit({ scope: "adhesion-contract", key: ip, limit: 20, windowSeconds: 600 })).allowed) {
          return new Response("Muitas tentativas. Aguarde alguns minutos.", { status: 429 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sha256Hex } = await import("@/lib/adhesion/fulfillment.server");
        const { data: row, error } = await supabaseAdmin
          .from("commercial_adhesion_requests")
          .select("protocol,contract_text,contract_version,contract_sha256,accepted_at,accepted_ip,email")
          .eq("contract_token_hash", await sha256Hex(params.token))
          .maybeSingle();
        if (error || !row) return notFound();
        const { buildContractPdf } = await import("@/lib/adhesion/contract-pdf.server");
        const bytes = await buildContractPdf({
          protocol: row.protocol,
          contractText: row.contract_text,
          contractVersion: row.contract_version,
          contractSha256: row.contract_sha256,
          acceptedAt: row.accepted_at,
          acceptedIp: row.accepted_ip,
          email: row.email,
        });
        return new Response(bytes as unknown as BodyInit, {
          headers: {
            "content-type": "application/pdf",
            "content-disposition": `inline; filename="contrato-${row.protocol}.pdf"`,
            "cache-control": "private, no-store",
            "x-robots-tag": "noindex",
          },
        });
      },
    },
  },
});
