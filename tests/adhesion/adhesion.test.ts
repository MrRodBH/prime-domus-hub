import { expect, test } from "bun:test";
import { CONTRACT_VERSION, CONTRACTOR, contractToText, renderContract } from "../../src/lib/adhesion/contract";
import { isValidCnpj, isValidCpf } from "../../src/lib/adhesion/documents";
import { adhesionSchema } from "../../src/lib/adhesion/schema";
import { formatMonthlyPrice, type PublicPlan } from "../../src/lib/public-plans";

const plan: PublicPlan = {
  code: "plan_basico",
  name: "Básico",
  description: "",
  monthlyPriceCents: 9700,
  userLimit: 5,
  propertyLimit: 50,
  photoLimit: 20,
  videoPolicy: null,
  features: ["CRM", "Website"],
};

const pf = {
  planCode: "plan_basico",
  contractVersion: CONTRACT_VERSION,
  personType: "pf" as const,
  legalName: "Maria Teste",
  tradeName: "",
  document: "529.982.247-25",
  creci: "12345-F",
  creciUf: "MG" as const,
  responsibleName: "",
  responsibleCpf: "",
  email: "maria@example.com",
  whatsapp: "(31) 98888-7777",
  cep: "30130-000",
  street: "Rua A",
  number: "10",
  complement: "",
  district: "Centro",
  city: "Belo Horizonte",
  state: "MG" as const,
  accepted: true as const,
};

const issues = (value: unknown) => {
  const result = adhesionSchema.safeParse(value);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
};

test("CPF e CNPJ são conferidos pelos dígitos verificadores", () => {
  expect(isValidCpf("529.982.247-25")).toBe(true);
  expect(isValidCpf("529.982.247-26")).toBe(false);
  expect(isValidCpf("111.111.111-11")).toBe(false);
  expect(isValidCnpj("11.222.333/0001-81")).toBe(true);
  expect(isValidCnpj("11.222.333/0001-82")).toBe(false);
  expect(isValidCnpj("12.ABC.345/01DE-35")).toBe(true);
});

test("pessoa física com dados completos é aceita", () => {
  expect(issues(pf)).toEqual([]);
});

test("CRECI e a UF do CRECI são obrigatórios para PF e para PJ", () => {
  expect(issues({ ...pf, creci: "" })).toContain("creci");
  expect(issues({ ...pf, creciUf: "" })).toContain("creciUf");
  const pj = { ...pf, personType: "pj", document: "11.222.333/0001-81", responsibleName: "Maria", responsibleCpf: "529.982.247-25" };
  expect(issues(pj)).toEqual([]);
  expect(issues({ ...pj, creci: "" })).toContain("creci");
  expect(issues({ ...pj, creciUf: "XX" })).toContain("creciUf");
});

test("e-mail é obrigatório e pessoa jurídica exige CNPJ e responsável legal", () => {
  expect(issues({ ...pf, email: "" })).toContain("email");
  const found = issues({ ...pf, personType: "pj" });
  expect(found).toContain("document");
  expect(found).toContain("responsibleName");
  expect(found).toContain("responsibleCpf");
});

test("sem o aceite do contrato a adesão não é registrada", () => {
  expect(issues({ ...pf, accepted: false })).toContain("accepted");
});

test("o contrato traz as partes, o plano e as obrigações combinadas", () => {
  const { accepted: _a, planCode: _p, contractVersion: _v, ...party } = pf;
  const text = contractToText(renderContract(party, plan));
  expect(text).toContain("Maria Teste");
  expect(text).toContain("CRECI nº 12345-F — MG");
  expect(text).toContain("Básico");
  expect(text).toContain(`${formatMonthlyPrice(9700)} por mês`);
  expect(formatMonthlyPrice(9700).replace(/\s/g, " ")).toBe("R$ 97");
  expect(text).toContain("até 5 usuários");
  expect(text).toContain("disponível em 99% do tempo de cada mês");
  expect(text).toContain(CONTRACTOR.forum);
  expect(text).toContain("Lei nº 13.709/2018");
  expect(text).toContain("sigilo");
  expect(text).toContain("Pagar as mensalidades");
});
