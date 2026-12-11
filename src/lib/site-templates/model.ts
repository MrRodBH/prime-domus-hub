// View model shared by the public website, the saved pages' header/footer and the builder preview.
import {
  DEFAULT_SITE_PAGES, SITE_PAGES, colorsFromConfiguration, resolveTemplate,
  type PaletteColors, type SiteTemplateId,
} from "./catalog";

export type SitePropertyCard = {
  id: string;
  slug: string | null;
  title: string;
  place: string;
  price: string;
  details: string[];
  image: string | null;
  badge?: string | null;
};

export type SiteModel = {
  templateId: SiteTemplateId;
  colors: PaletteColors;
  fonts: { heading: string; body: string };
  name: string;
  logoUrl: string | null;
  about: string;
  creci: string;
  hero: { eyebrow: string; title: string; subtitle: string; cta: string; imageUrl: string | null };
  menu: { label: string; url: string }[];
  contact: {
    phone: string; whatsapp: string; email: string; address: string; city: string;
    instagram: string; facebook: string; linkedin: string; youtube: string;
  };
  properties: SitePropertyCard[];
  /** Builder preview: links do not navigate and empty areas show examples. */
  preview: boolean;
};

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const record = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

export const DEFAULT_HERO_TITLE = "Encontre o imóvel certo para o seu momento";
export const DEFAULT_HERO_CTA = "Ver imóveis";

export function selectedPages(value: unknown) {
  const keys = Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : DEFAULT_SITE_PAGES;
  return SITE_PAGES.filter((page) => keys.includes(page.key));
}

function cityLine(city: string, state: string) {
  return [city, state].filter(Boolean).join(" - ");
}

/** Builder preview: built in the browser from the configuration being edited. */
export function modelFromSnapshot(
  snapshot: Record<string, unknown>,
  media: { logoUrl: string | null; heroUrl: string | null },
): SiteModel {
  const template = resolveTemplate(snapshot.website_theme);
  const hero = record(snapshot.home_hero);
  const lines = Array.isArray(hero.title_lines) ? hero.title_lines.filter((l): l is string => typeof l === "string") : [];
  return {
    templateId: template.id,
    colors: colorsFromConfiguration(snapshot),
    fonts: { heading: str(snapshot.heading_font) || template.headingFont, body: str(snapshot.body_font) || template.bodyFont },
    name: str(snapshot.trade_name) || "Sua imobiliária",
    logoUrl: media.logoUrl,
    about: str(snapshot.institutional_description),
    creci: str(snapshot.creci_or_registration),
    hero: {
      eyebrow: str(hero.eyebrow),
      title: lines.join(" ").trim() || DEFAULT_HERO_TITLE,
      subtitle: str(hero.subtitle),
      cta: str(hero.cta_primary) || DEFAULT_HERO_CTA,
      imageUrl: media.heroUrl,
    },
    menu: selectedPages(snapshot.website_selected_pages).map(({ label, url }) => ({ label, url })),
    contact: {
      phone: str(snapshot.primary_phone), whatsapp: str(snapshot.whatsapp), email: str(snapshot.primary_email),
      address: str(snapshot.address), city: cityLine(str(snapshot.city), str(snapshot.state)),
      instagram: str(snapshot.instagram), facebook: str(snapshot.facebook), linkedin: str(snapshot.linkedin), youtube: str(snapshot.youtube),
    },
    properties: [],
    preview: true,
  };
}

type PublishedSettings = {
  branding?: { logo_url?: string | null; site_name?: string };
  empresa?: { sobre_curto?: string; creci?: string };
  home_hero?: { eyebrow?: string; title_lines?: string[]; subtitle?: string; cta_primary?: string; image_url?: string | null };
  contato?: Record<string, string | undefined>;
  template?: { id: SiteTemplateId; colors: PaletteColors; heading_font: string; body_font: string };
};

/** Public website: built from the published configuration. */
export function modelFromSettings(
  site: PublishedSettings | null | undefined,
  menu: { label: string; url: string }[] | null | undefined,
  properties: SitePropertyCard[] = [],
): SiteModel {
  const template = resolveTemplate(site?.template?.id);
  const contato = site?.contato ?? {};
  return {
    templateId: template.id,
    colors: site?.template?.colors ?? colorsFromConfiguration({ website_theme: template.id }),
    fonts: { heading: site?.template?.heading_font || template.headingFont, body: site?.template?.body_font || template.bodyFont },
    name: str(site?.branding?.site_name) || "Imobiliária",
    logoUrl: site?.branding?.logo_url ?? null,
    about: str(site?.empresa?.sobre_curto),
    creci: str(site?.empresa?.creci),
    hero: {
      eyebrow: str(site?.home_hero?.eyebrow),
      title: (site?.home_hero?.title_lines ?? []).join(" ").trim() || DEFAULT_HERO_TITLE,
      subtitle: str(site?.home_hero?.subtitle),
      cta: str(site?.home_hero?.cta_primary) || DEFAULT_HERO_CTA,
      imageUrl: site?.home_hero?.image_url ?? null,
    },
    menu: menu && menu.length > 0 ? menu.map(({ label, url }) => ({ label, url })) : selectedPages(DEFAULT_SITE_PAGES).map(({ label, url }) => ({ label, url })),
    contact: {
      phone: str(contato.telefone), whatsapp: str(contato.whatsapp), email: str(contato.email),
      address: str(contato.endereco), city: str(contato.cidade),
      instagram: str(contato.instagram), facebook: str(contato.facebook), linkedin: str(contato.linkedin), youtube: str(contato.youtube),
    },
    properties,
    preview: false,
  };
}

export function formatPropertyPrice(price: number | null | undefined, onRequest?: boolean | null) {
  if (onRequest || !price) return "Sob consulta";
  return `R$ ${price.toLocaleString("pt-BR")}`;
}
