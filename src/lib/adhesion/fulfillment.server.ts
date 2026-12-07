// Server-only: what happens once an adhesion is paid. Idempotent — the payment notice and the
// status check on the payment page may both call it, in any order and more than once.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { PLATFORM_PUBLIC_ORIGIN } from "@/lib/platform-landing";
import { formatMonthlyPrice } from "@/lib/public-plans";
import { tenantSlugFrom } from "./tenant-slug";

export type ProviderRefs = { customerRef: string | null; subscriptionRef: string | null };
export type WelcomeAccess = "criar" | "entrar" | "pendente";
export const WELCOME_TEMPLATE = "boas-vindas-contratacao";

type Provisioned = {
  tenantId: string;
  adminState: "invited" | "unavailable";
  existingConfirmedAccount: boolean;
  administratorName: string;
};

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function newToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Link that lets the contracting party create the password of the first administrator. */
async function accessLink(email: string, provisioned: Provisioned): Promise<{ access: WelcomeAccess; url: string }> {
  const login = `${PLATFORM_PUBLIC_ORIGIN}/auth`;
  if (provisioned.adminState !== "invited") return { access: "pendente", url: login };
  if (provisioned.existingConfirmedAccount) return { access: "entrar", url: login };
  const redirectTo = `${PLATFORM_PUBLIC_ORIGIN}/reset-password`;
  for (const type of ["invite", "recovery"] as const) {
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({ type, email, options: { redirectTo } });
    const url = data?.properties?.action_link;
    if (!error && url) return { access: "criar", url };
  }
  return { access: "pendente", url: login };
}

export async function fulfillAdhesion(adhesionId: string, refs: ProviderRefs): Promise<{ tenantId: string }> {
  const paid = await supabaseAdmin
    .from("commercial_adhesion_requests")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", adhesionId)
    .eq("status", "awaiting_payment");
  if (paid.error) throw new Error(`adhesion paid update failed: ${paid.error.message}`);

  const { data: row, error } = await supabaseAdmin
    .from("commercial_adhesion_requests")
    .select("id,protocol,status,email,legal_name,trade_name,plan_snapshot,welcome_sent_at")
    .eq("id", adhesionId)
    .maybeSingle();
  if (error || !row) throw new Error(`adhesion load failed: ${error?.message ?? "not found"}`);
  if (row.status !== "paid") throw new Error("adhesion is not paid");

  const created = await supabaseAdmin.rpc("provision_adhesion_tenant", {
    p_adhesion: row.id,
    p_slug: tenantSlugFrom(row.trade_name || row.legal_name),
    p_customer_ref: refs.customerRef as string,
    p_subscription_ref: refs.subscriptionRef as string,
  });
  if (created.error) throw new Error(`adhesion provisioning failed: ${created.error.message}`);
  const provisioned = created.data as unknown as Provisioned;
  if (row.welcome_sent_at) return { tenantId: provisioned.tenantId };

  // Claim the welcome e-mail so two concurrent notices send it only once.
  const token = newToken();
  const claim = await supabaseAdmin
    .from("commercial_adhesion_requests")
    .update({ welcome_sent_at: new Date().toISOString(), contract_token_hash: await sha256Hex(token) })
    .eq("id", row.id)
    .is("welcome_sent_at", null)
    .select("id");
  if (claim.error) throw new Error(`welcome claim failed: ${claim.error.message}`);
  if (!claim.data?.length) return { tenantId: provisioned.tenantId };

  const release = async (note: string) => {
    await supabaseAdmin
      .from("commercial_adhesion_requests")
      .update({ welcome_sent_at: null, fulfillment_note: note })
      .eq("id", row.id);
  };
  try {
    const { access, url } = await accessLink(row.email, provisioned);
    const plan = (row.plan_snapshot ?? {}) as Record<string, unknown>;
    const cents = plan["monthlyPriceCents"];
    const { enqueueTransactional } = await import("@/lib/email/notify.server");
    const sent = await enqueueTransactional({
      templateName: WELCOME_TEMPLATE,
      to: row.email,
      fromName: "Real One",
      idempotencyKey: `adhesion-welcome-${row.id}`,
      templateData: {
        nome: provisioned.administratorName,
        empresa: row.trade_name || row.legal_name,
        plano: typeof plan["name"] === "string" ? plan["name"] : "",
        valor: typeof cents === "number" ? formatMonthlyPrice(cents) : "",
        protocolo: row.protocol,
        contratoUrl: `${PLATFORM_PUBLIC_ORIGIN}/api/public/adhesion-contract/${token}`,
        acesso: access,
        acessoUrl: url,
      },
    });
    if (!sent.ok) {
      await release(`welcome_${sent.reason ?? "failed"}`);
      throw new Error(`welcome e-mail not queued: ${sent.reason ?? "unknown"}`);
    }
    await supabaseAdmin
      .from("commercial_adhesion_requests")
      .update({ fulfillment_note: access === "pendente" ? "admin_access_needs_attention" : null })
      .eq("id", row.id);
    if (provisioned.adminState === "invited") {
      await supabaseAdmin
        .from("tenant_initial_admin_setup")
        .update({ delivery_status: access === "criar" ? "sent" : access === "entrar" ? "existing_account" : "failed" })
        .eq("tenant_id", provisioned.tenantId)
        .is("activated_at", null);
    }
  } catch (cause) {
    if (!(cause instanceof Error && cause.message.startsWith("welcome e-mail not queued"))) await release("welcome_error");
    throw cause;
  }
  return { tenantId: provisioned.tenantId };
}
