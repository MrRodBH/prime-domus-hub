import { createFileRoute } from "@tanstack/react-router";
import { DadosCadastraisPage } from "@/components/painel-config/DadosCadastraisPage";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/dados-cadastrais")({
  head: () => ({ meta: [{ title: "Dados cadastrais — Painel da empresa" }, { name: "description", content: "Dados cadastrais da imobiliária ou do corretor." }, { name: "robots", content: "noindex" }] }),
  component: DadosCadastraisPage,
});
