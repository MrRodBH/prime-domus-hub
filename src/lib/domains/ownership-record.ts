// Nome e valor do registro TXT que comprova a propriedade do domínio do cliente. Sem dependências.
export const OWNERSHIP_RECORD_PREFIX = "_realone";
export const OWNERSHIP_VALUE_PREFIX = "realone-domain-verification=";

export function ownershipRecordName(hostname: string): string {
  return `${OWNERSHIP_RECORD_PREFIX}.${hostname}`;
}
