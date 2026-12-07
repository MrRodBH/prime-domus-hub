import { expect, test } from "bun:test";
import { PLATFORM_WHATSAPP_URL } from "../../src/lib/platform-contact";

test("contato comercial usa o número aprovado com o código do Brasil", () => {
  const url = new URL(PLATFORM_WHATSAPP_URL);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/5531987008880");
});
test("demonstração usa o mesmo número comercial e o assistente convida para a página de planos", async () => {
  const { PLATFORM_DEMO_WHATSAPP_URL, PLATFORM_PLANS_URL } = await import("../../src/lib/platform-contact");
  const { buildFaqInstructions } = await import("../../src/lib/platform-faq");
  expect(new URL(PLATFORM_DEMO_WHATSAPP_URL).pathname).toBe("/5531987008880");
  expect(PLATFORM_PLANS_URL).toBe("https://realone.com.br/planos");
  expect(buildFaqInstructions([])).toContain("iniciar a contratação em https://realone.com.br/planos");
});
