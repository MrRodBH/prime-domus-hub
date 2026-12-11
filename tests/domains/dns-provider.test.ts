import { expect, test } from "bun:test";
import { identifyDnsProvider } from "../../src/lib/domains/dns-provider";

test("identifica os provedores mais usados no Brasil pelos servidores de nomes", () => {
  expect(identifyDnsProvider(["a.auto.dns.br.", "b.auto.dns.br."])?.nome).toBe("Registro.br");
  expect(identifyDnsProvider(["dana.ns.cloudflare.com", "rob.ns.cloudflare.com"])?.nome).toBe("Cloudflare");
  expect(identifyDnsProvider(["ns51.domaincontrol.com", "ns52.domaincontrol.com"])?.nome).toBe("GoDaddy");
  expect(identifyDnsProvider(["ns1.hostgator.com.br", "ns2.hostgator.com.br"])?.nome).toBe("HostGator");
  expect(identifyDnsProvider(["ns1.locaweb.com.br", "ns2.locaweb.com.br"])?.nome).toBe("Locaweb");
  expect(identifyDnsProvider(["ns1.dns-parking.com", "ns2.dns-parking.com"])?.nome).toBe("Hostinger");
  expect(identifyDnsProvider(["ns-12.awsdns-01.com", "ns-900.awsdns-48.net"])?.nome).toBe("Amazon Route 53");
});

test("não adivinha: provedor desconhecido, lista vazia ou servidores misturados ficam sem identificação", () => {
  expect(identifyDnsProvider([])).toBeNull();
  expect(identifyDnsProvider(["ns1.exemplo-desconhecido.net"])).toBeNull();
  expect(identifyDnsProvider(["dana.ns.cloudflare.com", "ns51.domaincontrol.com"])).toBeNull();
  expect(identifyDnsProvider(["ns.cloudflare.com.evil.net"])).toBeNull();
});
