// Address (slug) of a company created from a paid adhesion. Pure, client-safe.

/** First path segments the platform itself uses; a company can never take them. */
export const RESERVED_TENANT_SLUGS = new Set([
  "admin", "anuncie", "api", "app", "auth", "blog", "contato", "contratar", "demonstracao",
  "design-system", "email", "imoveis", "imovel", "invitations", "lancamentos", "lovable", "lp",
  "p", "pagamento", "planos", "plataforma", "privacidade", "reset-password", "sitemap", "sobre",
  "super", "unsubscribe", "www", "realone", "suporte",
]);

const MAX = 48;

export function tenantSlugFrom(name: string): string {
  let slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX)
    .replace(/-+$/g, "");
  if (slug.length < 2) slug = "empresa";
  if (RESERVED_TENANT_SLUGS.has(slug)) slug = `${slug}-imoveis`;
  return slug;
}
