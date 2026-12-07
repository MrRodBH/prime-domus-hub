import { expect, test } from "bun:test";
import { faqQuestionSchema } from "../../src/lib/platform-faq";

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