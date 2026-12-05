// Homepage share metadata. Tenant copy comes from the tenant's own published
// configuration; the approved fallbacks below keep the imported monolith homepage
// unchanged until a tenant fills its SEO fields, and the platform branch is the
// Real One SaaS marketing copy used when no tenant resolves for the host.

export const HOME_FALLBACK_TITLE = "RM Prime Imóveis — Alto padrão em Belo Horizonte";
export const HOME_FALLBACK_DESCRIPTION =
  "Imóveis de alto padrão em Lourdes, Belvedere, Vila da Serra e demais regiões nobres de Belo Horizonte. Conectando você ao seu melhor imóvel.";

export const PLATFORM_TITLE =
  "Real One — Plataforma de Gestão e Tecnologia com IA para Imobiliárias";
export const PLATFORM_DESCRIPTION =
  "Plataforma SaaS com inteligência artificial para imobiliárias: site e catálogo próprios, CRM com Kanban, gestão de imóveis, campanhas, domínio próprio e insights de decisão.";

export type HomeTenantSeo = { seoTitle: string; seoDescription: string } | null;

export function resolveHomeSeo(tenant: HomeTenantSeo): {
  title: string;
  description: string;
} {
  if (!tenant) return { title: PLATFORM_TITLE, description: PLATFORM_DESCRIPTION };
  return {
    title: tenant.seoTitle || HOME_FALLBACK_TITLE,
    description: tenant.seoDescription || HOME_FALLBACK_DESCRIPTION,
  };
}
