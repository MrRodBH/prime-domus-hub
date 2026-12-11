// Endereço pronto do site (nome.<base da plataforma>). Puro e seguro para navegador, servidor e roteador.
import { RESERVED_TENANT_SLUGS, tenantSlugFrom } from "../adhesion/tenant-slug";

export const PLATFORM_ADDRESS_BASE = "realone.com.br";
/** DNS, TLS e ponte assinada homologados em 2026-12-09: endereços reservados já abrem publicamente. */
export const PLATFORM_ADDRESS_LIVE = true;

/** Nomes usados pela própria plataforma (site, e-mail, infraestrutura); nunca viram endereço de cliente. */
const RESERVED_INFRA_LABELS = new Set([
  "origin", "sites", "notify", "send", "rsend", "mail", "webmail", "smtp", "imap", "pop", "ftp", "ns1", "ns2",
  "cdn", "static", "assets", "status", "painel", "portal", "demo", "dev", "hml", "staging", "teste", "test",
  "autodiscover", "autoconfig", "plataforma", "site", "ajuda", "help", "blog", "loja", "pagamentos", "billing",
]);

const LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])$/;

export function isReservedPlatformLabel(label: string): boolean {
  return RESERVED_TENANT_SLUGS.has(label) || RESERVED_INFRA_LABELS.has(label);
}

export function isValidPlatformLabel(label: string): boolean {
  return LABEL_RE.test(label) && !label.includes("--") && !isReservedPlatformLabel(label);
}

/** Transforma um nome comercial ("Imóveis São José") em nome de endereço ("imoveis-sao-jose"). */
export function platformLabelFrom(name: string): string {
  const label = tenantSlugFrom(name).replace(/-{2,}/g, "-");
  return isReservedPlatformLabel(label) ? `${label}-imoveis` : label;
}

export function platformHostname(label: string): string {
  return `${label}.${PLATFORM_ADDRESS_BASE}`;
}

/** Só aceita exatamente um nome válido e não reservado antes da base; qualquer outra forma não é endereço de cliente. */
export function platformLabelFromHost(host: string): string | null {
  const suffix = `.${PLATFORM_ADDRESS_BASE}`;
  if (!host.endsWith(suffix)) return null;
  const label = host.slice(0, -suffix.length);
  return isValidPlatformLabel(label) ? label : null;
}

/** A friendly availability page is valid only for an unresolved, well-formed ready address. */
export function shouldShowUnreservedPlatformAddress(host: string | null, tenantResolved: boolean): boolean {
  return !tenantResolved && host !== null && platformLabelFromHost(host) !== null;
}

/** Alternativas quando o nome já está em uso, na ordem em que são oferecidas. */
export function suggestPlatformLabels(label: string, year: number): string[] {
  const yy = String(year % 100).padStart(2, "0");
  const base = label.slice(0, 38).replace(/-+$/g, "");
  return [`${base}${yy}`, `${base}-imoveis`, `${base}-corretor`, `${base}-${yy}`, `${base}2`]
    .filter((candidate, index, all) => isValidPlatformLabel(candidate) && all.indexOf(candidate) === index);
}
