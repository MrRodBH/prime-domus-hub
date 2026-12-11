import { createFileRoute } from "@tanstack/react-router";
import { GestaoEquipePage } from "@/components/gestao-equipe/GestaoEquipePage";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/gestao-equipe")({
  head: () => ({ meta: [{ title: "Gestão Equipe — Painel da empresa" }, { name: "description", content: "Desempenho dos corretores e da equipe com base no CRM." }, { name: "robots", content: "noindex" }] }),
  component: GestaoEquipePage,
});
