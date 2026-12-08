// Single catalog for the website templates, palettes and starter pages.
// The configuration registry and the SQL validator must list the same ids.

export const SITE_TEMPLATE_IDS = ["minimalista", "exclusive", "urbano", "busca", "editorial", "classico"] as const;
export type SiteTemplateId = (typeof SITE_TEMPLATE_IDS)[number];

export const SITE_PALETTE_IDS = ["petroleo", "noir", "oceano", "terracota", "floresta", "grafite"] as const;
export type SitePaletteId = (typeof SITE_PALETTE_IDS)[number];

export type PaletteColors = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
};

export type SiteTemplateDefinition = {
  id: SiteTemplateId;
  name: string;
  tagline: string;
  description: string;
  palette: SitePaletteId;
  headingFont: string;
  bodyFont: string;
};

export const SITE_TEMPLATES: Record<SiteTemplateId, SiteTemplateDefinition> = {
  minimalista: {
    id: "minimalista", name: "Minimalista", tagline: "Linhas finas e elegância discreta",
    description: "Muito espaço em branco, texto ao lado da foto e imóveis em destaque sem distrações.",
    palette: "grafite", headingFont: "DM Sans", bodyFont: "DM Sans",
  },
  exclusive: {
    id: "exclusive", name: "Exclusive", tagline: "Alto padrão em tela cheia",
    description: "Foto de capa em tela cheia, fundo escuro e detalhes em dourado para imóveis de luxo.",
    palette: "noir", headingFont: "Playfair Display", bodyFont: "Lato",
  },
  urbano: {
    id: "urbano", name: "Urbano", tagline: "Moderno, dinâmico e direto",
    description: "Cantos arredondados, cartões limpos e visual jovem para imobiliárias de cidade.",
    palette: "oceano", headingFont: "Poppins", bodyFont: "Inter",
  },
  busca: {
    id: "busca", name: "Busca em destaque", tagline: "Feito para gerar contatos",
    description: "A busca de imóveis aparece logo no topo, com mais imóveis visíveis na primeira página.",
    palette: "floresta", headingFont: "Montserrat", bodyFont: "Source Sans 3",
  },
  editorial: {
    id: "editorial", name: "Editorial", tagline: "Estética de revista de arquitetura",
    description: "Logo centralizada, títulos grandes e refinados e um imóvel principal em evidência.",
    palette: "terracota", headingFont: "Cormorant Garamond", bodyFont: "Inter",
  },
  classico: {
    id: "classico", name: "Clássico", tagline: "Tradição e credibilidade",
    description: "Faixa de contatos no topo, estrutura institucional e rodapé completo.",
    palette: "petroleo", headingFont: "Merriweather", bodyFont: "Roboto",
  },
};

export const SITE_PALETTES: Record<SitePaletteId, { id: SitePaletteId; name: string; colors: PaletteColors }> = {
  petroleo: { id: "petroleo", name: "Petróleo e dourado", colors: { background: "#faf7f2", surface: "#f1ece3", text: "#1c2b2e", muted: "#6b7775", primary: "#0f3d44", secondary: "#a8d5d0", accent: "#b89968" } },
  noir: { id: "noir", name: "Preto e ouro", colors: { background: "#0e0e10", surface: "#18181b", text: "#f3ead9", muted: "#a39c8e", primary: "#c8a45c", secondary: "#2a2a2e", accent: "#e2c27a" } },
  oceano: { id: "oceano", name: "Azul oceano", colors: { background: "#ffffff", surface: "#f2f6fa", text: "#14213d", muted: "#5c6b82", primary: "#1d4e89", secondary: "#cfe3f7", accent: "#f59e0b" } },
  terracota: { id: "terracota", name: "Terracota e areia", colors: { background: "#fbf6f0", surface: "#f3e9dc", text: "#3a2a22", muted: "#7c6a5e", primary: "#9c4a2f", secondary: "#e8d2bd", accent: "#c98a3b" } },
  floresta: { id: "floresta", name: "Verde floresta", colors: { background: "#f7f8f4", surface: "#ebefe4", text: "#1f2d24", muted: "#66756b", primary: "#23513a", secondary: "#cfe0d2", accent: "#c2a14a" } },
  grafite: { id: "grafite", name: "Grafite e coral", colors: { background: "#ffffff", surface: "#f4f4f5", text: "#18181b", muted: "#71717a", primary: "#27272a", secondary: "#e4e4e7", accent: "#e4572e" } },
};

export const SITE_PAGES = [
  { key: "inicio", label: "Início", url: "/" },
  { key: "imoveis", label: "Imóveis", url: "/imoveis" },
  { key: "lancamentos", label: "Lançamentos", url: "/lancamentos" },
  { key: "sobre", label: "Sobre", url: "/sobre" },
  { key: "contato", label: "Contato", url: "/contato" },
] as const;
export type SitePageKey = (typeof SITE_PAGES)[number]["key"];
export const DEFAULT_SITE_PAGES: SitePageKey[] = ["inicio", "imoveis", "sobre", "contato"];

const HEX_RE = /^#[0-9a-f]{6}$/i;
export const isHexColor = (value: unknown): value is string => typeof value === "string" && HEX_RE.test(value);
export const isSiteTemplateId = (value: unknown): value is SiteTemplateId =>
  typeof value === "string" && (SITE_TEMPLATE_IDS as readonly string[]).includes(value);
export const isSitePaletteId = (value: unknown): value is SitePaletteId =>
  typeof value === "string" && (SITE_PALETTE_IDS as readonly string[]).includes(value);

export function resolveTemplate(value: unknown): SiteTemplateDefinition {
  return SITE_TEMPLATES[isSiteTemplateId(value) ? value : "minimalista"];
}

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const v = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}
export const isDarkColor = (hex: string) => isHexColor(hex) && luminance(hex) < 0.35;
/** Text colour that stays readable on top of the given background. */
export const readableOn = (hex: string) => (isDarkColor(hex) ? "#ffffff" : "#141414");

/** Configuration keys written when a palette is chosen; the accent can be overridden freely. */
export function paletteToConfiguration(colors: PaletteColors, accent?: string | null): Record<string, string> {
  const finalAccent = isHexColor(accent) ? accent.toLowerCase() : colors.accent;
  return {
    primary_color: colors.primary,
    secondary_color: colors.secondary,
    accent_color: finalAccent,
    background_color: colors.background,
    surface_color: colors.surface,
    text_color: colors.text,
    muted_text_color: colors.muted,
    button_color: colors.primary,
    link_color: finalAccent,
  };
}

/** Colours of a saved configuration; anything missing falls back to the template's palette. */
export function colorsFromConfiguration(snapshot: Record<string, unknown>): PaletteColors {
  const base = SITE_PALETTES[isSitePaletteId(snapshot.website_palette) ? snapshot.website_palette : resolveTemplate(snapshot.website_theme).palette].colors;
  const pick = (key: string, fallback: string) => (isHexColor(snapshot[key]) ? (snapshot[key] as string) : fallback);
  if (!isSitePaletteId(snapshot.website_palette)) return base;
  return {
    background: pick("background_color", base.background),
    surface: pick("surface_color", base.surface),
    text: pick("text_color", base.text),
    muted: pick("muted_text_color", base.muted),
    primary: pick("primary_color", base.primary),
    secondary: pick("secondary_color", base.secondary),
    accent: pick("accent_color", base.accent),
  };
}
