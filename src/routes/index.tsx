import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { TemplateHome } from "@/components/site-templates/TemplateSite";
import { toPropertyCard, useSiteModel } from "@/components/site-templates/useSiteModel";
import { obterSitePublico, obterSiteSettings } from "@/lib/api/site.functions";
import { listarMenuPublico } from "@/lib/api/menu.functions";
import { listarImoveis } from "@/lib/api/catalogo.functions";
import { resolveHomeSeo } from "@/lib/home-seo";
import { EnderecoProntoDisponivel } from "@/components/platform/EnderecoProntoDisponivel";

type HomeHeadData = {
  tenant: { seoTitle: string; seoDescription: string; name: string } | null;
  unreservedPlatformAddress?: boolean;
};

const featuredQuery = { queryKey: ["home-destaques"], queryFn: () => listarImoveis({ data: { apenas_destaque: true, limite: 8 } }) };
const recentQuery = { queryKey: ["home-recentes"], queryFn: () => listarImoveis({ data: { limite: 8 } }) };

export const Route = createFileRoute("/")({
  head: ({ loaderData }) => {
    const data = loaderData as HomeHeadData | undefined;
    if (data?.unreservedPlatformAddress) {
      const title = "Endereço ainda não utilizado — Real One";
      const description = "Este endereço ainda não está em uso. Conheça a demonstração e os planos da plataforma Real One para imobiliárias.";
      return {
        meta: [
          { title },
          { name: "description", content: description },
          { property: "og:title", content: title },
          { property: "og:description", content: description },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { title, description } = resolveHomeSeo(data?.tenant ?? null);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { property: "og:url", content: "/" },
      ],
      links: [{ rel: "canonical", href: "/" }],
    };
  },
  loader: async ({ context }) => {
    const publicSite = await context.queryClient.ensureQueryData({
      queryKey: ["public-site-state"],
      queryFn: () => obterSitePublico(),
    });
    if (publicSite.status === "unreserved") {
      return { tenant: null, unreservedPlatformAddress: true };
    }
    const [settings, featured] = await Promise.all([
      context.queryClient.ensureQueryData({ queryKey: ["site-settings"], queryFn: () => obterSiteSettings().catch(() => null) }),
      context.queryClient.ensureQueryData(featuredQuery).catch(() => []),
      context.queryClient.ensureQueryData({ queryKey: ["menu-header"], queryFn: () => listarMenuPublico().catch(() => []) }),
    ]);
    if ((featured ?? []).length === 0) await context.queryClient.ensureQueryData(recentQuery).catch(() => []);
    return {
      unreservedPlatformAddress: false,
      tenant: settings
        ? {
            seoTitle: settings.seo_global.default_title ?? "",
            seoDescription: settings.seo_global.default_description ?? "",
            name: settings.branding.site_name ?? "",
          }
        : null,
    };
  },
  component: Home,
});

function Home() {
  const { data: publicSite } = useSuspenseQuery({
    queryKey: ["public-site-state"],
    queryFn: () => obterSitePublico(),
  });
  return publicSite.status === "unreserved" ? <EnderecoProntoDisponivel /> : <PublishedHome />;
}

function PublishedHome() {
  const { data: featured } = useQuery({ ...featuredQuery, staleTime: 2 * 60 * 1000 });
  const noFeatured = featured !== undefined && featured.length === 0;
  // Without highlighted properties the home shows the most recent ones.
  const { data: recent } = useQuery({ ...recentQuery, staleTime: 2 * 60 * 1000, enabled: noFeatured });
  const list = featured && featured.length > 0 ? featured : recent ?? [];
  const model = useSiteModel(list.map((item) => toPropertyCard(item as Parameters<typeof toPropertyCard>[0])));
  return <TemplateHome model={model} />;
}
