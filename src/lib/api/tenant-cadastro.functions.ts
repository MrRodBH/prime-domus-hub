// Dados cadastrais da empresa: leitura e gravação sempre para a empresa do usuário conectado (requireTenant).
import { createServerFn } from "@tanstack/react-start";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { CADASTRO_VAZIO, cadastroEmpresaSchema, UFS, type CadastroEmpresa } from "@/lib/cadastro-empresa";

export interface CadastroEmpresaDto { cadastro: CadastroEmpresa; salvo: boolean; ehAdmin: boolean }

const txt = (v: unknown) => (typeof v === "string" ? v : "");
const uf = (v: unknown): CadastroEmpresa["creciUf"] => UFS.find((u) => u === v) ?? CADASTRO_VAZIO.creciUf;

function deLinha(l: Record<string, unknown>): CadastroEmpresa {
  const e = (l["address"] && typeof l["address"] === "object" ? l["address"] : {}) as Record<string, unknown>;
  return {
    tipo: l["person_type"] === "pf" ? "pf" : "pj",
    nome: txt(l["legal_name"]), nomeComercial: txt(l["trade_name"]), documento: txt(l["document"]).replace(/\D/g, ""),
    creci: txt(l["creci"]), creciUf: uf(l["creci_uf"]), email: txt(l["email"]), whatsapp: txt(l["whatsapp"]).replace(/\D/g, ""),
    telefone: txt(l["phone"]).replace(/\D/g, ""), responsavel: txt(l["responsible_name"]),
    endereco: {
      cep: txt(e["cep"]).replace(/\D/g, ""), rua: txt(e["rua"] ?? e["street"]), numero: txt(e["numero"] ?? e["number"]), complemento: txt(e["complemento"] ?? e["complement"]),
      bairro: txt(e["bairro"] ?? e["district"]), cidade: txt(e["cidade"] ?? e["city"]), uf: txt(e["uf"] ?? e["state"]),
    },
  };
}

async function acesso(context: { userId: string; tenant: { tenantId: string } }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const tenantId = context.tenant.tenantId;
  const { data: membro } = await db.from("tenant_members").select("tenant_role, is_owner, membership_status")
    .eq("tenant_id", tenantId).eq("user_id", context.userId).maybeSingle();
  const ehAdmin = membro?.membership_status === "active" && (membro.is_owner === true || membro.tenant_role === "admin" || membro.tenant_role === "owner");
  return { db, tenantId, ehAdmin };
}

/** Sem cadastro salvo, o formulário abre com o que a empresa informou na contratação, para conferência. */
export const obterCadastroEmpresa = createServerFn({ method: "GET" })
  .middleware([requireTenant])
  .handler(async ({ context }): Promise<CadastroEmpresaDto> => {
    const { db, tenantId, ehAdmin } = await acesso(context);
    const { data: salvo } = await db.from("tenant_cadastro").select("*").eq("tenant_id", tenantId).maybeSingle();
    if (salvo) return { cadastro: deLinha(salvo), salvo: true, ehAdmin };
    if (!ehAdmin) return { cadastro: CADASTRO_VAZIO, salvo: false, ehAdmin };
    const { data: adesao } = await db.from("commercial_adhesion_requests")
      .select("person_type, legal_name, trade_name, document, creci, creci_uf, email, whatsapp, responsible_name, address")
      .eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(1).maybeSingle();
    return { cadastro: adesao ? deLinha(adesao) : CADASTRO_VAZIO, salvo: false, ehAdmin };
  });

export const salvarCadastroEmpresa = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .inputValidator((d) => cadastroEmpresaSchema.parse(d))
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const { db, tenantId, ehAdmin } = await acesso(context);
    if (!ehAdmin) throw new Error("Somente o administrador da empresa pode alterar os dados cadastrais.");
    const { error } = await db.from("tenant_cadastro").upsert({
      tenant_id: tenantId, person_type: data.tipo, legal_name: data.nome, trade_name: data.nomeComercial, document: data.documento,
      creci: data.creci, creci_uf: data.creciUf, email: data.email, whatsapp: data.whatsapp, phone: data.telefone,
      responsible_name: data.responsavel, address: data.endereco, updated_by: context.userId, updated_at: new Date().toISOString(),
    }, { onConflict: "tenant_id" });
    if (error) throw new Error("Não foi possível salvar. Tente novamente.");
    return { ok: true };
  });
