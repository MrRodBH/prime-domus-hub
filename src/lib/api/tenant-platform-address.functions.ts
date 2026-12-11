// Endereço pronto do site: leitura e reserva sempre para a empresa do usuário conectado (requireTenant).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { readTenantOwnDomainPlan } from "@/lib/plan-site-address.server";
import { isValidPlatformLabel, PLATFORM_ADDRESS_BASE, PLATFORM_ADDRESS_LIVE, platformLabelFrom, suggestPlatformLabels } from "@/lib/domains/platform-address";

/** dominioProprio: incluido = o plano em vigor permite; cadastrados = domínios próprios ainda não removidos. */
export interface EnderecoProntoDto { base: string; atual: string | null; sugestao: string; ehAdmin: boolean; noAr: boolean; dominioProprio: { incluido: boolean; plano: string | null; cadastrados: number } }
export interface DisponibilidadeDto { nome: string; disponivel: boolean; alternativas: string[] }

const nomeSchema = z.object({ nome: z.string().trim().min(2).max(80) });

async function acesso(context: { userId: string; tenant: { tenantId: string } }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const tenantId = context.tenant.tenantId;
  const { data: membro } = await db.from("tenant_members").select("tenant_role, is_owner, membership_status")
    .eq("tenant_id", tenantId).eq("user_id", context.userId).maybeSingle();
  const ehAdmin = membro?.membership_status === "active" && (membro.is_owner === true || membro.tenant_role === "admin" || membro.tenant_role === "owner");
  return { db, tenantId, ehAdmin };
}

/** Um nome está livre quando não é de outra empresa, nem como endereço pronto nem como identificação. */
async function ocupados(db: any, tenantId: string, nomes: string[]): Promise<Set<string>> {
  const [enderecos, empresas] = await Promise.all([
    db.from("tenant_platform_addresses").select("label, tenant_id").in("label", nomes),
    db.from("tenants").select("slug, id").in("slug", nomes),
  ]);
  if (enderecos.error || empresas.error) throw new Error("Não foi possível consultar a disponibilidade. Tente novamente.");
  const usados = new Set<string>();
  for (const l of (enderecos.data ?? []) as { label: string; tenant_id: string }[]) if (l.tenant_id !== tenantId) usados.add(l.label);
  for (const l of (empresas.data ?? []) as { slug: string; id: string }[]) if (l.id !== tenantId) usados.add(l.slug);
  return usados;
}

export const obterEnderecoPronto = createServerFn({ method: "GET" })
  .middleware([requireTenant])
  .handler(async ({ context }): Promise<EnderecoProntoDto> => {
    const { db, tenantId, ehAdmin } = await acesso(context);
    const [atual, cadastro, empresa, plano, dominios] = await Promise.all([
      db.from("tenant_platform_addresses").select("label").eq("tenant_id", tenantId).maybeSingle(),
      db.from("tenant_cadastro").select("trade_name").eq("tenant_id", tenantId).maybeSingle(),
      db.from("tenants").select("nome").eq("id", tenantId).maybeSingle(),
      readTenantOwnDomainPlan(tenantId),
      db.from("tenant_domains").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).neq("status", "revoked"),
    ]);
    const nome = (typeof cadastro.data?.trade_name === "string" && cadastro.data.trade_name.trim()) || empresa.data?.nome || "";
    return {
      base: PLATFORM_ADDRESS_BASE, atual: atual.data?.label ?? null, sugestao: nome, ehAdmin,
      noAr: PLATFORM_ADDRESS_LIVE,
      dominioProprio: { incluido: plano.ownDomain, plano: plano.planName, cadastrados: dominios.count ?? 0 },
    };
  });

export const verificarEnderecoPronto = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .inputValidator((d) => nomeSchema.parse(d))
  .handler(async ({ context, data }): Promise<DisponibilidadeDto> => {
    const { db, tenantId } = await acesso(context);
    const nome = platformLabelFrom(data.nome);
    const candidatos = suggestPlatformLabels(nome, new Date().getFullYear());
    const usados = await ocupados(db, tenantId, [nome, ...candidatos]);
    const disponivel = isValidPlatformLabel(nome) && !usados.has(nome);
    return { nome, disponivel, alternativas: disponivel ? [] : candidatos.filter((c) => !usados.has(c)).slice(0, 3) };
  });

export const reservarEnderecoPronto = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .inputValidator((d) => nomeSchema.parse(d))
  .handler(async ({ context, data }): Promise<{ nome: string }> => {
    const { db, tenantId, ehAdmin } = await acesso(context);
    if (!ehAdmin) throw new Error("Somente o administrador da empresa pode definir o endereço do site.");
    const nome = data.nome.toLowerCase();
    if (!isValidPlatformLabel(nome)) throw new Error("Esse nome não pode ser usado como endereço. Escolha outro.");
    if ((await ocupados(db, tenantId, [nome])).has(nome)) throw new Error("Esse nome acabou de ser escolhido por outra empresa. Escolha outro.");
    const agora = new Date().toISOString();
    const { error } = await db.from("tenant_platform_addresses")
      .upsert({ tenant_id: tenantId, label: nome, created_by: context.userId, updated_at: agora }, { onConflict: "tenant_id" });
    if (error) throw new Error(error.code === "23505" ? "Esse nome acabou de ser escolhido por outra empresa. Escolha outro." : "Não foi possível salvar. Tente novamente.");
    return { nome };
  });
