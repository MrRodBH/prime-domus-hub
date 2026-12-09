// Primeiros passos da empresa: leitura e confirmação sempre para a empresa do usuário conectado (requireTenant).
import { createServerFn } from "@tanstack/react-start";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { estadoPassoSite, type EstadoPasso, type PrimeirosPassosEntrada } from "@/lib/onboarding";

export interface PrimeirosPassosDto extends PrimeirosPassosEntrada { empresa: string; ehAdmin: boolean }

async function acesso(context: { userId: string; tenant: { tenantId: string } }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const tenantId = context.tenant.tenantId;
  const { data: membro } = await db.from("tenant_members").select("tenant_role, is_owner, membership_status")
    .eq("tenant_id", tenantId).eq("user_id", context.userId).maybeSingle();
  const ehAdmin = membro?.membership_status === "active" && (membro.is_owner === true || membro.tenant_role === "admin" || membro.tenant_role === "owner");
  return { db, tenantId, ehAdmin };
}

export const obterPrimeirosPassos = createServerFn({ method: "GET" })
  .middleware([requireTenant])
  .handler(async ({ context }): Promise<PrimeirosPassosDto> => {
    const { db, tenantId, ehAdmin } = await acesso(context);
    const [tenant, dominios, membros, estado, versoes, imoveis, cadastro, enderecoPronto] = await Promise.all([
      db.from("tenants").select("nome").eq("id", tenantId).maybeSingle(),
      db.from("tenant_domains").select("status, enabled").eq("tenant_id", tenantId),
      db.from("tenant_members").select("user_id", { count: "exact", head: true }).eq("tenant_id", tenantId).in("membership_status", ["active", "invited"]),
      db.from("tenant_onboarding_state").select("team_reviewed_at").eq("tenant_id", tenantId).maybeSingle(),
      db.from("site_settings_versions").select("status, setup:value->>website_setup_status").eq("tenant_id", tenantId).eq("key", "configuration").in("status", ["published", "draft"]),
      db.from("imoveis").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId),
      db.from("tenant_cadastro").select("tenant_id", { count: "exact", head: true }).eq("tenant_id", tenantId),
      db.from("tenant_platform_addresses").select("tenant_id", { count: "exact", head: true }).eq("tenant_id", tenantId),
    ]);
    const linhas = (dominios.data ?? []) as { status: string; enabled: boolean }[];
    const dominio: EstadoPasso = (enderecoPronto.count ?? 0) > 0 || linhas.some((d) => d.enabled && d.status === "active") ? "concluido" : linhas.some((d) => !["removal_pending", "removed"].includes(d.status)) ? "andamento" : "pendente";
    const equipe: EstadoPasso = estado.data?.team_reviewed_at || (membros.count ?? 0) > 1 ? "concluido" : "pendente";
    if (versoes.error) throw new Error("Não foi possível carregar as configurações.");
    const setup = (status: string) => ((versoes.data ?? []) as { status: string; setup: string | null }[]).find((v) => v.status === status)?.setup ?? null;
    const site = estadoPassoSite(setup("published"), setup("draft"));
    return { empresa: tenant.data?.nome ?? "", ehAdmin, cadastro: (cadastro.count ?? 0) > 0 ? "concluido" : "pendente", dominio, equipe, site, imoveis: imoveis.count ?? 0 };
  });

/** O administrador confirma que a equipe está definida (por exemplo, quando atua sozinho). */
export const confirmarEtapaEquipe = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .handler(async ({ context }): Promise<{ ok: true }> => {
    const { db, tenantId, ehAdmin } = await acesso(context);
    if (!ehAdmin) throw new Error("Somente o administrador da empresa pode concluir esta etapa.");
    const agora = new Date().toISOString();
    const { error } = await db.from("tenant_onboarding_state")
      .upsert({ tenant_id: tenantId, team_reviewed_at: agora, team_reviewed_by: context.userId, updated_at: agora }, { onConflict: "tenant_id" });
    if (error) throw new Error("Não foi possível salvar. Tente novamente.");
    return { ok: true };
  });
