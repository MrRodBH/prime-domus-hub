import { expect, test } from "bun:test";
import { renderContract, contractToText } from "../../src/lib/adhesion/contract";
import type { PublicPlan } from "../../src/lib/public-plans";
import { planFeaturesWithoutAddress, planHasOwnDomain, planMetadataHasOwnDomain, selectTenantPlan, siteAddressOffer } from "../../src/lib/plan-site-address";

const base: PublicPlan = { code: "p", name: "Básico", description: "", monthlyPriceCents: 9700, userLimit: 5, propertyLimit: 50, photoLimit: 20, videoPolicy: null, features: ["Website", "CRM"] };
const superior: PublicPlan = { ...base, name: "Avançado", features: ["Website", "Domínio próprio", "CRM"] };
const party = { personType: "pf" as const, legalName: "Maria", tradeName: "", document: "52998224725", creci: "1", creciUf: "MG", email: "m@x.com", whatsapp: "31999999999", cep: "30130000", street: "Rua A", number: "1", complement: "", district: "Centro", city: "BH", state: "MG", responsibleName: "", responsibleCpf: "" };

test("plano sem o recurso oferece só o endereço pronto; com o recurso, domínio próprio pelo suporte", () => {
  expect(planHasOwnDomain(base)).toBe(false);
  expect(siteAddressOffer(base)).toMatchObject({ ownDomainIncluded: false, ownDomain: "Domínio próprio não incluído neste plano" });
  expect(siteAddressOffer(base).ready).toContain("suaimobiliaria.realone.com.br");
  expect(planHasOwnDomain(superior)).toBe(true);
  expect(siteAddressOffer(superior).ownDomain).toContain("configurado pelo nosso suporte");
  expect(planFeaturesWithoutAddress(superior)).toEqual(["Website", "CRM"]);
});

test("o contrato informa o endereço do site conforme o plano", () => {
  const basico = contractToText(renderContract(party as never, base));
  expect(basico).toContain("1.4. Endereço do site");
  expect(basico).toContain("nome-escolhido.realone.com.br");
  expect(basico).toContain("não está incluída neste plano");
  const avancado = contractToText(renderContract(party as never, superior));
  expect(avancado).toContain("configurada pela equipe de suporte da CONTRATADA");
  expect(avancado).not.toContain("não está incluída neste plano");
  expect(avancado).not.toContain("Recursos incluídos: Website, Domínio próprio");
});

test("o direito da empresa vem do plano em vigor e, na dúvida, não há domínio próprio", () => {
  const plans = [
    { id: "1", code: "basico", name: "Básico", metadata: { onboarding: { features: ["Website"] } } },
    { id: "2", code: "avancado", name: "Avançado", metadata: { onboarding: { features: ["Domínio próprio"] } } },
  ];
  expect(selectTenantPlan([{ plan_id: "2", status: "active" }], "basico", plans)?.name).toBe("Avançado");
  expect(selectTenantPlan([{ plan_id: "2", status: "canceled" }, { plan_id: "1", status: "active" }], null, plans)?.name).toBe("Básico");
  expect(selectTenantPlan([], "avancado", plans)?.name).toBe("Avançado");
  expect(selectTenantPlan([], null, plans)).toBeNull();
  expect(planMetadataHasOwnDomain(plans[1]?.metadata)).toBe(true);
  expect(planMetadataHasOwnDomain(plans[0]?.metadata)).toBe(false);
  expect(planMetadataHasOwnDomain(null)).toBe(false);
  expect(planMetadataHasOwnDomain({ onboarding: { features: "Domínio próprio" } })).toBe(false);
});
