// Tela Follow CRs aprovada da RM Prime.
import { createFileRoute } from "@tanstack/react-router";
import { FollowCrsPage } from "@/components/painel-rm/FollowCrsPage";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/follow-crs")({
  head: () => ({ meta: [{ title: "Follow CRs — Painel da empresa" }, { name: "description", content: "Performance semanal dos corretores em gestão à vista." }, { name: "robots", content: "noindex" }] }),
  component: FollowCrsPage,
});
