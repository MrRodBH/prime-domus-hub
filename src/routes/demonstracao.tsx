import { createFileRoute } from "@tanstack/react-router";
import { DEMO_MODULOS, TenantDemoWorkspace, type DemoModulo } from "@/components/demo/tenant/TenantDemoWorkspace";

export const Route = createFileRoute("/demonstracao")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { modulo?: string } => {
    const modulo = search["modulo"];
    return typeof modulo === "string" && modulo !== "" && DEMO_MODULOS.includes(modulo) ? { modulo } : {};
  },
  head: () => ({
    meta: [
      { title: "Demonstração da plataforma — Real One" },
      {
        name: "description",
        content:
          "Demonstração interativa da plataforma Real One com dados fictícios de uma imobiliária.",
      },
      { property: "og:title", content: "Demonstração da plataforma — Real One" },
      { property: "og:description", content: "Conheça o painel do Real One com os dados fictícios de uma imobiliária." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: DemonstracaoRoute,
});

function DemonstracaoRoute() {
  const { modulo } = Route.useSearch();
  return <TenantDemoWorkspace modulo={(modulo ?? "") as DemoModulo} />;
}
