// Gestão Equipe: leitura analítica do CRM. Usa a mesma autorização e o mesmo alcance do CRM
// (administrador e gerente veem a equipe; corretor vê só a própria carteira) — nenhuma gravação.
import { createServerFn } from "@tanstack/react-start";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { authorizeTenantCrmOperation, trustedTenantCrmContext } from "@/lib/api/tenant-crm-authority.server";
import { listTenantLeadsForContext } from "@/lib/api/tenant-crm.functions";
import { statusParaEtapa } from "@/lib/rm-crm/types";
import type { ClienteEquipe } from "@/lib/gestao-equipe";

const ATENDIMENTOS = new Set(["ligacao", "whatsapp", "email", "reuniao", "reuniao_presencial", "video_chamada", "anotacao", "outros"]);

export const obterGestaoEquipe = createServerFn({ method: "GET" })
  .middleware([requireTenant])
  .handler(async ({ context }): Promise<ClienteEquipe[]> => {
    const base = await listTenantLeadsForContext(context, { limit: 500 });
    if (base.length === 0) return [];
    const decision = await authorizeTenantCrmOperation(trustedTenantCrmContext(context), "lead.list");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const ids = base.map((l) => l.id);
    const [extras, atividades, tarefas, temperaturas] = await Promise.all([
      db.from("leads").select("id, corretor_id").eq("tenant_id", decision.tenantId).in("id", ids),
      db.from("lead_atividades").select("lead_id, tipo, metadata, created_at").eq("tenant_id", decision.tenantId).in("lead_id", ids),
      db.from("crm_lead_tasks").select("lead_id, due_at").eq("tenant_id", decision.tenantId).in("lead_id", ids).in("status", ["open", "in_progress"]).order("due_at", { ascending: true }),
      db.from("lead_temperaturas").select("lead_id, temperatura").eq("tenant_id", decision.tenantId).in("lead_id", ids),
    ]);
    const temperatura = new Map<string, ClienteEquipe["temperatura"]>((temperaturas.data ?? []).map((t: any) => [t.lead_id, t.temperatura]));
    if (extras.error || atividades.error || tarefas.error || temperaturas.error) throw new Error("Não foi possível carregar os dados da equipe.");
    const corretorDoLead = new Map<string, string>((extras.data ?? []).filter((e: any) => e.corretor_id).map((e: any) => [e.id, e.corretor_id]));
    const corretorIds = [...new Set(corretorDoLead.values())];
    const { data: corretores } = corretorIds.length
      ? await db.from("corretores").select("id, nome").eq("tenant_id", decision.tenantId).in("id", corretorIds)
      : { data: [] };
    const nome = new Map<string, string>((corretores ?? []).map((c: any) => [c.id, c.nome]));
    const atendimentos = new Map<string, string[]>();
    const visitas = new Map<string, string[]>();
    for (const a of atividades.data ?? []) {
      const tipo = typeof a.metadata?.tipo_original === "string" ? a.metadata.tipo_original : a.tipo;
      const alvo = tipo === "visita" ? visitas : ATENDIMENTOS.has(tipo) ? atendimentos : null;
      if (alvo) alvo.set(a.lead_id, [...(alvo.get(a.lead_id) ?? []), a.created_at]);
    }
    const proxima = new Map<string, string>();
    for (const t of tarefas.data ?? []) if (t.due_at && !proxima.has(t.lead_id)) proxima.set(t.lead_id, t.due_at);
    return base.map((l) => {
      const corretorId = corretorDoLead.get(l.id);
      return {
        id: l.id, nome: l.nome, telefone: l.telefone ?? "", corretor: corretorId ? nome.get(corretorId) ?? null : null,
        etapa: statusParaEtapa(l.status), criadoEm: l.created_at,
        atendimentos: atendimentos.get(l.id) ?? [], visitas: visitas.get(l.id) ?? [],
        imovel: l.imovel?.titulo && l.imovel.slug ? { titulo: l.imovel.titulo, slug: l.imovel.slug } : null,
        valor: l.valor_estimado ?? l.imovel?.preco ?? 0, proximaAcao: proxima.get(l.id) ?? null, temperatura: temperatura.get(l.id) ?? null,
      };
    });
  });
