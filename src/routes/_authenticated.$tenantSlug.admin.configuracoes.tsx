import { createFileRoute } from "@tanstack/react-router";
import { PrimeirosPassosPage } from "@/components/painel-config/PrimeirosPassosPage";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — Painel da empresa" }, { name: "description", content: "Primeiros passos: domínio, usuários e permissões e site." }, { name: "robots", content: "noindex" }] }),
  component: PrimeirosPassosPage,
});
