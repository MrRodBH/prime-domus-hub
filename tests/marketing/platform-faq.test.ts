import { expect, test } from "bun:test";
import { buildFaqInstructions, faqQuestionSchema } from "../../src/lib/platform-faq";

function publicDeviceFacts() {
  const source = buildFaqInstructions([]).split("\n").at(-1);
  if (!source) throw new Error("Fonte pública ausente");
  return JSON.parse(source).deviceAccess;
}

test("a IA recebe acesso web responsivo como fato oficial", () => {
  expect(publicDeviceFacts()).toMatchObject({ web: true, responsive: true });
});

test("a IA recebe suporte a smartphones, tablets e computadores", () => {
  expect(publicDeviceFacts().devices).toEqual(["smartphone", "tablet", "computador"]);
});

test("a IA recebe que não é necessário instalar aplicativo", () => {
  expect(publicDeviceFacts().requiresAppInstallation).toBe(false);
});

test("FAQ aceita somente uma pergunta, nunca comandos de modelo ou autoridade de empresa", () => {
  expect(faqQuestionSchema.safeParse({ question: "Como contratar?" }).success).toBe(true);
  expect(faqQuestionSchema.safeParse({ question: "Como contratar?", tenantId: "rmprime" }).success).toBe(false);
  expect(faqQuestionSchema.safeParse({ question: "Como contratar?", model: "other" }).success).toBe(false);
});
test("perguntas vazias e entradas acima do tamanho máximo são rejeitadas antes de consumir IA", () => {
  expect(faqQuestionSchema.safeParse({ question: "   " }).success).toBe(false);
  expect(faqQuestionSchema.safeParse({ question: "x".repeat(500) }).success).toBe(true);
  expect(faqQuestionSchema.safeParse({ question: "x".repeat(501) }).success).toBe(false);
});