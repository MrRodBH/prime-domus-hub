import { createFileRoute, Link } from "@tanstack/react-router";
import { FaqPainel } from "@/components/painel-ajuda/FaqPainel";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/faq")({
  head: () => ({ meta: [{ title: "FAQ — Painel da empresa" }, { name: "description", content: "Perguntas frequentes sobre o uso do painel." }, { name: "robots", content: "noindex" }] }),
  component: FaqRoute,
});

function FaqRoute() {
  const { tenantSlug } = Route.useParams();
  return <FaqPainel ajuda={<Button asChild variant="outline"><Link to="/$tenantSlug/admin/suporte" params={{ tenantSlug }}>Falar com o suporte</Link></Button>} />;
}
