// Endereço do site por plano: regra única usada pela página de planos, pelo contrato, pelo painel e pelo servidor.
// Todo plano tem o endereço pronto; o domínio próprio só existe nos planos que marcam esse recurso e é configurado pelo suporte.
import { PLATFORM_ADDRESS_BASE } from "./domains/platform-address";

/** Nome do recurso em "Recursos incluídos" do plano (Super Admin). Marcado = o plano permite domínio próprio. */
export const OWN_DOMAIN_FEATURE = "Domínio próprio";

export const READY_ADDRESS_EXAMPLE = `suaimobiliaria.${PLATFORM_ADDRESS_BASE}`;
export const OWN_DOMAIN_EXAMPLE = "www.suaimobiliaria.com.br";

export function planHasOwnDomain(plan: { features: readonly string[] }): boolean {
  return plan.features.includes(OWN_DOMAIN_FEATURE);
}

/** Lê o recurso direto do cadastro do plano (metadata.onboarding.features). Qualquer formato inesperado = não incluído. */
export function planMetadataHasOwnDomain(metadata: unknown): boolean {
  if (!metadata || typeof metadata !== "object") return false;
  const onboarding = (metadata as Record<string, unknown>)["onboarding"];
  if (!onboarding || typeof onboarding !== "object") return false;
  const features = (onboarding as Record<string, unknown>)["features"];
  return Array.isArray(features) && features.includes(OWN_DOMAIN_FEATURE);
}

/** Recursos para listar com ✓, sem o domínio próprio (ele aparece no bloco "Endereço do site"). */
export function planFeaturesWithoutAddress(plan: { features: readonly string[] }): string[] {
  return plan.features.filter((feature) => feature !== OWN_DOMAIN_FEATURE);
}

export type SiteAddressOffer = { ready: string; ownDomain: string; ownDomainIncluded: boolean };

/** Textos do bloco "Endereço do site" exibido ao visitante em cada plano. */
export function siteAddressOffer(plan: { features: readonly string[] }): SiteAddressOffer {
  const included = planHasOwnDomain(plan);
  return {
    ready: `Endereço pronto ${READY_ADDRESS_EXAMPLE}, no ar na hora`,
    ownDomain: included
      ? `Domínio próprio (${OWN_DOMAIN_EXAMPLE}), configurado pelo nosso suporte`
      : "Domínio próprio não incluído neste plano",
    ownDomainIncluded: included,
  };
}

/** Cláusula do contrato sobre o endereço do site, conforme o plano. */
export function siteAddressClause(plan: { features: readonly string[] }): string {
  const ready = `o plano contratado inclui um endereço pronto para o site, no formato nome-escolhido.${PLATFORM_ADDRESS_BASE}, definido pela CONTRATANTE no painel e sujeito à disponibilidade do nome`;
  if (!planHasOwnDomain(plan)) {
    return `1.4. Endereço do site: ${ready}. A conexão de domínio próprio da CONTRATANTE não está incluída neste plano e depende da migração para um plano que a contemple.`;
  }
  return `1.4. Endereço do site: ${ready}. O plano inclui também a conexão de um domínio próprio da CONTRATANTE, configurada pela equipe de suporte da CONTRATADA mediante solicitação no painel. O registro, a renovação e os custos do domínio junto ao provedor são de responsabilidade da CONTRATANTE, que fará no provedor os ajustes indicados pelo suporte ou lhe dará os meios para fazê-los. O prazo para o domínio entrar no ar depende do provedor do domínio; até lá, o site permanece disponível no endereço pronto.`;
}

export type TenantPlanRow = { id: string; code: string; name: string; metadata: unknown };
export type TenantSubscriptionRow = { plan_id: string | null; status: string | null };

const ENDED = new Set(["canceled", "cancelled", "expired", "ended"]);

/** Plano em vigor da empresa: a assinatura mais recente não encerrada; sem assinatura, o plano do cadastro da empresa. */
export function selectTenantPlan(
  subscriptionsNewestFirst: readonly TenantSubscriptionRow[],
  tenantPlanCode: string | null,
  plans: readonly TenantPlanRow[],
): TenantPlanRow | null {
  const current = subscriptionsNewestFirst.find((sub) => sub.plan_id && !ENDED.has(sub.status ?? ""));
  if (current) return plans.find((plan) => plan.id === current.plan_id) ?? null;
  return tenantPlanCode ? plans.find((plan) => plan.code === tenantPlanCode) ?? null : null;
}
