import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { SuporteForm } from "@/components/painel-ajuda/SuporteForm";
import { enviarChamadoSuporte } from "@/lib/api/tenant-support.functions";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/suporte")({
  head: () => ({ meta: [{ title: "Suporte — Painel da empresa" }, { name: "description", content: "Envie sua dúvida à equipe de suporte." }, { name: "robots", content: "noindex" }] }),
  component: SuporteRoute,
});

function SuporteRoute() {
  const enviar = useServerFn(enviarChamadoSuporte);
  const envio = useMutation({
    mutationFn: (chamado: { assunto: string; mensagem: string }) => enviar({ data: chamado }),
    onSuccess: (r) => { if (!r.ok) toast.error(r.erro ?? "Não foi possível enviar o chamado."); },
    onError: () => toast.error("Não foi possível enviar o chamado. Tente novamente."),
  });
  return <SuporteForm enviando={envio.isPending} enviado={envio.data?.ok === true} onEnviar={(chamado) => envio.mutate(chamado)} />;
}
