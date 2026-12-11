import { expect, test } from "bun:test";
import { OWNERSHIP_VALUE_PREFIX, ownershipRecordName, resolveSiteAddress } from "../../src/lib/domains/site-address";

test("o registro de verificação usa o nome da plataforma, não o nome antigo", () => {
  expect(ownershipRecordName("www.imobiliariasilva.com.br")).toBe("_realone.www.imobiliariasilva.com.br");
  expect(OWNERSHIP_VALUE_PREFIX).toBe("realone-domain-verification=");
});

test("domínio digitado sem www vira site em www, com a raiz redirecionando", () => {
  expect(resolveSiteAddress("imobiliariasilva.com.br")).toEqual({
    siteHostname: "www.imobiliariasilva.com.br",
    rootHostname: "imobiliariasilva.com.br",
    registrableDomain: "imobiliariasilva.com.br",
  });
  expect(resolveSiteAddress("https://ImobiliariaSilva.com.br/contato").siteHostname).toBe("www.imobiliariasilva.com.br");
});

test("domínio digitado com www continua em www", () => {
  expect(resolveSiteAddress("www.imobiliariasilva.com.br").siteHostname).toBe("www.imobiliariasilva.com.br");
  expect(resolveSiteAddress("www.silva.com").rootHostname).toBe("silva.com");
});

test("outro subendereço escolhido pelo cliente é mantido, sem redirecionamento da raiz", () => {
  expect(resolveSiteAddress("imoveis.grupo-silva.com.br")).toEqual({
    siteHostname: "imoveis.grupo-silva.com.br",
    rootHostname: null,
    registrableDomain: "grupo-silva.com.br",
  });
});
