import { useQuery } from "@tanstack/react-query";
import { obterSiteSettings } from "@/lib/api/site.functions";
import { listarMenuPublico } from "@/lib/api/menu.functions";
import { formatPropertyPrice, modelFromSettings, type SiteModel, type SitePropertyCard } from "@/lib/site-templates/model";

type CatalogProperty = {
  id: string; slug: string; titulo: string; preco?: number | null; preco_sob_consulta?: boolean | null;
  area_util?: number | null; quartos?: number | null; suites?: number | null; vagas?: number | null;
  badge?: string | null; imagem_capa?: string | null; bairro?: unknown;
};

export function toPropertyCard(p: CatalogProperty): SitePropertyCard {
  const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;
  const details = [
    p.suites ? plural(p.suites, "suíte", "suítes") : p.quartos ? plural(p.quartos, "quarto", "quartos") : "",
    p.area_util ? `${p.area_util} m²` : "",
    p.vagas ? plural(p.vagas, "vaga", "vagas") : "",
  ].filter(Boolean);
  return {
    id: p.id, slug: p.slug, title: p.titulo,
    place: (p.bairro as { nome?: string } | null)?.nome ?? "",
    price: formatPropertyPrice(p.preco, p.preco_sob_consulta),
    details, image: p.imagem_capa ?? null, badge: p.badge ?? null,
  };
}

/** Published website model. Shares its query keys with the header, footer and saved preview. */
export function useSiteModel(properties: SitePropertyCard[] = []): SiteModel {
  const { data: site } = useQuery({ queryKey: ["site-settings"], queryFn: () => obterSiteSettings(), staleTime: 5 * 60 * 1000 });
  const { data: menu } = useQuery({ queryKey: ["menu-header"], queryFn: () => listarMenuPublico(), staleTime: 5 * 60 * 1000 });
  const header = (menu ?? []).filter((item) => item.location === "header" && item.visivel);
  return modelFromSettings(site, header, properties);
}
