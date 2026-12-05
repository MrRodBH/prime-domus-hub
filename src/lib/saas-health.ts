export const BASIC_PLAN_LIMITS = { users: 5, properties: 50, photosPerProperty: 20, videosPerProperty: 1, videoSeconds: 60 } as const;

export type HealthInput = { status: string; subscriptionStatus: string | null; lastAccessAt: string | null; membros: number; imoveisTotal: number; maxFotosImovel: number };
export type Health = { nivel: "saudavel" | "atencao" | "risco"; diasSemAcesso: number | null; motivos: string[]; upgrade: string[] };

const pct = (used: number, lim: number) => Math.round((used / lim) * 100);

export function classifyTenantHealth(t: HealthInput, now = Date.now(), limits: { users: number; properties: number; photosPerProperty: number } = BASIC_PLAN_LIMITS): Health {
  const motivos: string[] = []; const upgrade: string[] = [];
  const dias = t.lastAccessAt ? Math.floor((now - new Date(t.lastAccessAt).getTime()) / 86400_000) : null;
  let nivel: Health["nivel"] = "saudavel";
  const bump = (n: Health["nivel"]) => { if (n === "risco" || nivel === "saudavel") nivel = n; };
  if (["past_due", "suspended", "canceled", "unpaid"].includes(t.subscriptionStatus ?? "")) { bump("risco"); motivos.push("Pagamento ou assinatura com pendência"); }
  if (!["ativo", "active"].includes(t.status)) { bump("risco"); motivos.push("Empresa não está ativa"); }
  if (dias == null) { bump("risco"); motivos.push("Nenhum acesso registrado"); }
  else if (dias > 14) { bump("risco"); motivos.push(`Sem acesso há ${dias} dias`); }
  else if (dias > 7) { bump("atencao"); motivos.push(`Sem acesso há ${dias} dias`); }
  if (pct(t.membros, limits.users) >= 80) upgrade.push(`Usuários ${t.membros}/${limits.users}`);
  if (pct(t.imoveisTotal, limits.properties) >= 80) upgrade.push(`Imóveis ${t.imoveisTotal}/${limits.properties}`);
  if (pct(t.maxFotosImovel, limits.photosPerProperty) >= 100) upgrade.push(`Fotos por imóvel no teto (${t.maxFotosImovel}/${limits.photosPerProperty})`);
  return { nivel, diasSemAcesso: dias, motivos, upgrade };
}
