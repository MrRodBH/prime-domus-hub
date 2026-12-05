// Adaptador do Follow CRs aprovado da RM Prime. Sempre requireTenant + filtro tenant_id;
// RLS (is_active_tenant_admin) garante que só o admin ativo da empresa lê/grava.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";

export interface SemanaFollow { id: string; data_referencia: string; arquivo_nome: string; criado_em: string; total: number }
export interface RegistroFollow {
  id: string; semana_id: string; cliente: string; telefone: string | null; visitas_confirmadas: number; observacao: string | null;
  status: string; oferta: string; assinado: boolean; ticket: number; mais_de_um_cr: boolean; corretor_nome: string;
  corretor_id: string | null; dias_expirar: number | null; imovel_url: string | null;
}

const db = (c: any) => c.supabase as any;

const linhaSchema = z.object({
  cliente: z.string().trim().max(200).default(""),
  telefone: z.string().trim().max(40).nullable().default(null),
  visitas_confirmadas: z.number().int().min(0).max(10000).default(0),
  observacao: z.string().trim().max(40).nullable().default(null),
  status: z.string().trim().max(40).default(""),
  oferta: z.string().trim().max(40).default(""),
  assinado: z.boolean().default(false),
  en_converteu: z.string().trim().max(200).nullable().default(null),
  ticket: z.number().min(0).max(1_000_000_000).default(0),
  num_crs: z.number().int().min(0).max(50).default(1),
  mais_de_um_cr: z.boolean().default(false),
  corretor_nome: z.string().trim().max(200).default(""),
  dias_expirar: z.number().int().min(-5000).max(5000).nullable().default(null),
  imovel_url: z.string().trim().max(500).nullable().default(null),
});
const importarSchema = z.object({
  data_referencia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data da semana."),
  arquivo_nome: z.string().trim().max(200).default(""),
  linhas: z.array(linhaSchema).min(1, "A planilha não tem linhas válidas.").max(5000),
});
export type LinhaFollow = z.input<typeof linhaSchema>;

export function normalizarNome(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function contarPorSemana(c: any, tenantId: string): Promise<SemanaFollow[]> {
  const { data, error } = await db(c).from("tenant_follow_semanas")
    .select("id, data_referencia, arquivo_nome, criado_em, tenant_follow_registros(count)")
    .eq("tenant_id", tenantId).order("data_referencia", { ascending: false }).limit(52);
  if (error) throw new Error("Não foi possível carregar as semanas.");
  return (data ?? []).map((l: any) => ({ id: l.id, data_referencia: l.data_referencia, arquivo_nome: l.arquivo_nome, criado_em: l.criado_em, total: l.tenant_follow_registros?.[0]?.count ?? 0 }));
}

export const importarPlanilhaFollow = createServerFn({ method: "POST" }).middleware([requireTenant])
  .inputValidator((e: unknown) => importarSchema.parse(e))
  .handler(async ({ data, context }) => {
    const tenantId = context.tenant.tenantId;
    const { data: corretores } = await db(context).from("corretores").select("id, nome").eq("tenant_id", tenantId);
    const mapa = new Map<string, string>((corretores ?? []).map((p: any) => [normalizarNome(p.nome ?? ""), p.id]));
    const { data: semana, error } = await db(context).from("tenant_follow_semanas")
      .upsert({ tenant_id: tenantId, data_referencia: data.data_referencia, arquivo_nome: data.arquivo_nome, enviado_por: (context as any).userId ?? null, atualizado_em: new Date().toISOString() }, { onConflict: "tenant_id,data_referencia" })
      .select("id").single();
    if (error || !semana) throw new Error("Não foi possível registrar a semana.");
    await db(context).from("tenant_follow_registros").delete().eq("tenant_id", tenantId).eq("semana_id", semana.id);
    const registros = data.linhas.map((l) => ({ ...l, tenant_id: tenantId, semana_id: semana.id, corretor_id: mapa.get(normalizarNome(l.corretor_nome)) ?? null }));
    for (let i = 0; i < registros.length; i += 500) {
      const { error: e } = await db(context).from("tenant_follow_registros").insert(registros.slice(i, i + 500));
      if (e) throw new Error("Não foi possível salvar os dados da planilha.");
    }
    return { semana_id: semana.id as string, total: registros.length };
  });

export const listarSemanasFollow = createServerFn({ method: "GET" }).middleware([requireTenant])
  .handler(async ({ context }) => contarPorSemana(context, context.tenant.tenantId));

export const listarRegistrosFollow = createServerFn({ method: "POST" }).middleware([requireTenant])
  .inputValidator((e: unknown) => z.object({ semanas: z.array(z.string().uuid()).max(52) }).parse(e))
  .handler(async ({ data, context }): Promise<RegistroFollow[]> => {
    if (data.semanas.length === 0) return [];
    const { data: linhas, error } = await db(context).from("tenant_follow_registros")
      .select("id, semana_id, cliente, telefone, visitas_confirmadas, observacao, status, oferta, assinado, ticket, mais_de_um_cr, corretor_nome, corretor_id, dias_expirar, imovel_url")
      .eq("tenant_id", context.tenant.tenantId).in("semana_id", data.semanas).limit(20000);
    if (error) throw new Error("Não foi possível carregar os dados das semanas.");
    return (linhas ?? []).map((l: any) => ({ ...l, ticket: Number(l.ticket) }));
  });

export const excluirSemanaFollow = createServerFn({ method: "POST" }).middleware([requireTenant])
  .inputValidator((e: unknown) => z.object({ id: z.string().uuid() }).parse(e))
  .handler(async ({ data, context }) => {
    const { error, count } = await db(context).from("tenant_follow_semanas").delete({ count: "exact" }).eq("tenant_id", context.tenant.tenantId).eq("id", data.id);
    if (error || !count) throw new Error("Não foi possível excluir a semana.");
    return { ok: true };
  });
