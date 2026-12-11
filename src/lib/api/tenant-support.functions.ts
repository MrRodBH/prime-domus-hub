// Chamado de suporte: enviado por e-mail à caixa de suporte da plataforma, sempre identificado
// pela empresa e pelo usuário conectados (requireTenant) — nunca por dados informados pela tela.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { ASSUNTOS_SUPORTE, ASSUNTO_SUPORTE_VALORES, MENSAGEM_SUPORTE_MAX, MENSAGEM_SUPORTE_MIN } from "@/lib/painel-suporte";

const DESTINO_PADRAO = "suporte@realone.com.br";

export const enviarChamadoSuporte = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .inputValidator((entrada: { assunto: string; mensagem: string }) => z.object({
    assunto: z.enum(ASSUNTO_SUPORTE_VALORES),
    mensagem: z.string().trim().min(MENSAGEM_SUPORTE_MIN).max(MENSAGEM_SUPORTE_MAX),
  }).strict().parse(entrada))
  .handler(async ({ data, context }): Promise<{ ok: boolean; erro?: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const tenantId = context.tenant.tenantId;
    const [{ data: usuario }, { data: tenant }, { data: membro }] = await Promise.all([
      context.supabase.auth.getUser(),
      db.from("tenants").select("nome, slug").eq("id", tenantId).maybeSingle(),
      db.from("tenant_members").select("display_name, tenant_role").eq("tenant_id", tenantId).eq("user_id", context.userId).maybeSingle(),
    ]);
    const email = usuario.user?.email;
    if (!email || !tenant) return { ok: false, erro: "Não foi possível identificar sua conta. Entre novamente e tente outra vez." };
    const { enqueueTransactional } = await import("@/lib/email/notify.server");
    const resultado = await enqueueTransactional({
      templateName: "chamado-suporte",
      to: process.env["PLATFORM_SUPPORT_EMAIL"]?.trim() || DESTINO_PADRAO,
      fromName: "Real One",
      templateData: {
        empresa: tenant.nome, slug: tenant.slug, nome: membro?.display_name || email, email, papel: membro?.tenant_role ?? "",
        assunto: ASSUNTOS_SUPORTE.find((a) => a.valor === data.assunto)?.rotulo ?? data.assunto,
        mensagem: data.mensagem, enviado_em: new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
      },
    });
    if (!resultado.ok) {
      console.error(`[suporte] chamado não enfileirado: ${resultado.reason ?? "desconhecido"}`);
      return { ok: false, erro: "Não foi possível enviar o chamado agora. Tente novamente em alguns minutos." };
    }
    return { ok: true };
  });
