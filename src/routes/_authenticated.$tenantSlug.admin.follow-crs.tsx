// Endereço antigo do Follow CRs: a tela foi substituída por Gestão Equipe.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$tenantSlug/admin/follow-crs")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$tenantSlug/admin/gestao-equipe", params: { tenantSlug: params.tenantSlug }, replace: true });
  },
});
