// Regra única do domínio próprio: endereço principal do site (o registro de verificação está em ownership-record.ts).
// O site fica em "www" porque o apontamento (CNAME) não é aceito na raiz na maioria dos provedores.
import { normalizeDomainHostname } from "./domain-normalization";

export { OWNERSHIP_RECORD_PREFIX, OWNERSHIP_VALUE_PREFIX, ownershipRecordName } from "./ownership-record";

export interface SiteAddress {
  /** Endereço onde o site fica publicado. */
  siteHostname: string;
  /** Endereço sem "www" que deve redirecionar para o site; nulo quando o cliente usa um subendereço próprio. */
  rootHostname: string | null;
  registrableDomain: string;
}

/** "dominio.com.br" e "www.dominio.com.br" viram site em www; outros subendereços são mantidos como digitados. */
export function resolveSiteAddress(input: string): SiteAddress {
  const limpo = input.trim().replace(/^https?:\/\//i, "").replace(/[/?#].*$/, "");
  const { hostname, registrableDomain } = normalizeDomainHostname(limpo);
  const www = `www.${registrableDomain}`;
  if (hostname === registrableDomain || hostname === www) {
    return { siteHostname: www, rootHostname: registrableDomain, registrableDomain };
  }
  return { siteHostname: hostname, rootHostname: null, registrableDomain };
}
