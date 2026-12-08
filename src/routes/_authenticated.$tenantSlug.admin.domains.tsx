import { createFileRoute } from "@tanstack/react-router";
import { EnderecoSitePage } from "@/components/painel-config/EnderecoSitePage";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/domains")({
  head: () => ({ meta: [{ title: "Endereço do site — Painel da empresa" }, { name: "description", content: "Endereço pronto ou domínio próprio para o site da empresa." }, { name: "robots", content: "noindex" }] }),
  component: EnderecoSitePage,
});
