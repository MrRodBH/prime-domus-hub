import { expect, test } from "bun:test";
import { isValidPlatformLabel, PLATFORM_ADDRESS_LIVE, platformHostname, platformLabelFrom, platformLabelFromHost, shouldShowUnreservedPlatformAddress, suggestPlatformLabels } from "../../src/lib/domains/platform-address";
import { selectExactlyOnePlatformAddress } from "../../src/lib/tenant.server";

test("o endereço pronto está liberado depois da homologação da infraestrutura", () => {
  expect(PLATFORM_ADDRESS_LIVE).toBe(true);
});

test("o nome comercial vira um endereço pronto na base da plataforma", () => {
  expect(platformLabelFrom("Imóveis São José")).toBe("imoveis-sao-jose");
  expect(platformHostname("imoveis-sao-jose")).toBe("imoveis-sao-jose.realone.com.br");
});

test("nome já em uso recebe alternativas, a primeira com o ano (xyz → xyz26)", () => {
  expect(suggestPlatformLabels("xyz", 2026)[0]).toBe("xyz26");
  expect(suggestPlatformLabels("xyz", 2026)).toContain("xyz-imoveis");
});

test("nomes da própria plataforma nunca viram endereço de cliente", () => {
  for (const nome of ["www", "planos", "contratar", "pagamento", "auth", "api", "origin", "sites", "notify", "suporte", "plataforma"]) {
    expect(isValidPlatformLabel(nome)).toBe(false);
    expect(platformLabelFromHost(`${nome}.realone.com.br`)).toBeNull();
  }
  expect(platformLabelFrom("Planos")).toBe("planos-imoveis");
});

test("só um nome simples antes da base é endereço de cliente", () => {
  expect(platformLabelFromHost("xyz.realone.com.br")).toBe("xyz");
  expect(platformLabelFromHost("realone.com.br")).toBeNull();
  expect(platformLabelFromHost("a.xyz.realone.com.br")).toBeNull();
  expect(platformLabelFromHost("xyz.realone.com.br.evil.com")).toBeNull();
  expect(platformLabelFromHost("xn--abc.realone.com.br")).toBeNull();
});

test("só um endereço pronto válido e sem empresa reservada mostra a página amigável", () => {
  expect(shouldShowUnreservedPlatformAddress("xyz.realone.com.br", false)).toBe(true);
  expect(shouldShowUnreservedPlatformAddress("xyz.realone.com.br", true)).toBe(false);
  expect(shouldShowUnreservedPlatformAddress("realone.com.br", false)).toBe(false);
  expect(shouldShowUnreservedPlatformAddress("www.realone.com.br", false)).toBe(false);
  expect(shouldShowUnreservedPlatformAddress("imobiliaria.com.br", false)).toBe(false);
  expect(shouldShowUnreservedPlatformAddress(null, false)).toBe(false);
});

test("a empresa do endereço pronto vem do registro do servidor, e só quando é exatamente uma", () => {
  const linha = { tenant_id: "t1", tenant_slug: "xyz-imoveis", tenant_name: "XYZ", address_label: "xyz", authority_mode: "platform_address" };
  expect(selectExactlyOnePlatformAddress([linha], "xyz")?.canonicalHostname).toBe("xyz.realone.com.br");
  expect(selectExactlyOnePlatformAddress([], "xyz")).toBeNull();
  expect(selectExactlyOnePlatformAddress([linha, linha], "xyz")).toBeNull();
  expect(selectExactlyOnePlatformAddress([linha], "outro")).toBeNull();
  expect(selectExactlyOnePlatformAddress([{ ...linha, authority_mode: "tenant_domains" }], "xyz")).toBeNull();
});
