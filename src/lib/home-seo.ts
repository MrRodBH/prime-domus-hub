// Homepage share metadata. Tenant copy comes from the tenant's own published
// configuration; until the company fills its SEO fields a neutral copy with its
// own name is used. The platform branch is the Real One SaaS marketing copy used
// when no tenant resolves for the host.

export const HOME_FALLBACK_NAME = "Imobiliária";
export const HOME_FALLBACK_TITLE_SUFFIX = "Imóveis à venda e para alugar";
export const HOME_FALLBACK_DESCRIPTION =
  "Encontre apartamentos, casas e lançamentos com atendimento especializado. Fale com a nossa equipe.";

export const PLATFORM_TITLE =
  "Real One — Plataforma de Gestão e Tecnologia com IA para Imobiliárias";
export const PLATFORM_DESCRIPTION =
  "Plataforma com IA para imobiliárias: site e domínio próprios, CMS, cadastro de imóveis, portais, CRM e gestão de leads, landing pages, campanhas, agenda e KPIs.";

export type HomeTenantSeo = { seoTitle: string; seoDescription: string; name?: string } | null;

export function resolveHomeSeo(tenant: HomeTenantSeo): {
  title: string;
  description: string;
} {
  if (!tenant) return { title: PLATFORM_TITLE, description: PLATFORM_DESCRIPTION };
  return {
    title: tenant.seoTitle || `${tenant.name || HOME_FALLBACK_NAME} — ${HOME_FALLBACK_TITLE_SUFFIX}`,
    description: tenant.seoDescription || HOME_FALLBACK_DESCRIPTION,
  };
}
