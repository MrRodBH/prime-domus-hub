import { expect, test } from "bun:test";
import { PLATFORM_WHATSAPP_URL } from "../../src/lib/platform-contact";

test("contato comercial usa o número aprovado com o código do Brasil", () => {
  const url = new URL(PLATFORM_WHATSAPP_URL);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/5531987008880");
});