// Identifica onde o DNS de um domínio está hospedado a partir dos servidores de nomes (NS).
// Regra única, sem acesso a rede: usada pelo painel e pelos testes.
export interface DnsProvider {
  id: string;
  nome: string;
  /** Endereço onde o cliente entra na conta do provedor. */
  login: string;
  /** Onde ficam os registros de DNS dentro da conta do provedor, quando conhecido. */
  areaDns?: string;
}

const PROVIDERS: readonly (DnsProvider & { sufixos: readonly string[] })[] = [
  { id: "registro-br", nome: "Registro.br", login: "https://registro.br/login/", areaDns: "clique no seu domínio e, em “DNS”, escolha “Editar zona”", sufixos: ["dns.br", "registro.br"] },
  { id: "cloudflare", nome: "Cloudflare", login: "https://dash.cloudflare.com/login", areaDns: "escolha o seu domínio e abra “DNS › Records”", sufixos: ["ns.cloudflare.com"] },
  { id: "godaddy", nome: "GoDaddy", login: "https://sso.godaddy.com/", areaDns: "abra “Meus produtos”, escolha o domínio e clique em “DNS”", sufixos: ["domaincontrol.com"] },
  { id: "hostgator", nome: "HostGator", login: "https://cliente.hostgator.com.br/", areaDns: "abra “Domínios” e escolha “Zona DNS” no seu domínio", sufixos: ["hostgator.com.br", "hostgator.com", "hostgator.mx"] },
  { id: "locaweb", nome: "Locaweb", login: "https://login.locaweb.com.br/", areaDns: "abra “Domínios” e escolha “Zona de DNS” no seu domínio", sufixos: ["locaweb.com.br"] },
  { id: "hostinger", nome: "Hostinger", login: "https://hpanel.hostinger.com/", areaDns: "abra “Domínios”, escolha o domínio e clique em “DNS / Nameservers”", sufixos: ["dns-parking.com", "hostinger.com", "hostinger.com.br"] },
  { id: "uol-host", nome: "UOL Host", login: "https://painel.uolhost.uol.com.br/", sufixos: ["uol.com.br", "uolhost.com.br"] },
  { id: "kinghost", nome: "KingHost", login: "https://painel.kinghost.com.br/", sufixos: ["kinghost.net", "kinghost.com.br"] },
  { id: "umbler", nome: "Umbler", login: "https://app.umbler.com/", sufixos: ["umbler.com"] },
  { id: "namecheap", nome: "Namecheap", login: "https://www.namecheap.com/myaccount/login/", sufixos: ["registrar-servers.com", "namecheaphosting.com"] },
  { id: "squarespace", nome: "Squarespace Domains", login: "https://account.squarespace.com/domains", sufixos: ["squarespacedns.com", "googledomains.com"] },
  { id: "wix", nome: "Wix", login: "https://manage.wix.com/account/domains", sufixos: ["wixdns.net"] },
  { id: "route53", nome: "Amazon Route 53", login: "https://console.aws.amazon.com/route53/", sufixos: ["awsdns"] },
  { id: "ionos", nome: "IONOS", login: "https://login.ionos.com/", sufixos: ["ui-dns.com", "ui-dns.org", "ui-dns.de", "ui-dns.biz"] },
  { id: "digitalocean", nome: "DigitalOcean", login: "https://cloud.digitalocean.com/login", sufixos: ["digitalocean.com"] },
  { id: "name-com", nome: "Name.com", login: "https://www.name.com/account/login", sufixos: ["name.com"] },
];

function pertence(servidor: string, sufixo: string): boolean {
  // "awsdns" aparece no meio do nome (ns-1.awsdns-01.org); os demais são sufixos exatos.
  if (sufixo === "awsdns") return /(^|\.)awsdns-\d+\.[a-z.]+$/.test(servidor);
  return servidor === sufixo || servidor.endsWith(`.${sufixo}`);
}

/** Só identifica quando todos os servidores de nomes são do mesmo provedor conhecido. */
export function identifyDnsProvider(nameservers: readonly string[]): DnsProvider | null {
  const servidores = nameservers.map((s) => s.trim().toLowerCase().replace(/\.$/, "")).filter(Boolean);
  if (servidores.length === 0) return null;
  for (const { sufixos, ...provedor } of PROVIDERS) {
    if (servidores.every((s) => sufixos.some((sufixo) => pertence(s, sufixo)))) return provedor;
  }
  return null;
}
