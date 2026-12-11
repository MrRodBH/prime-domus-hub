import { expect, test } from "bun:test";
import { FAQ_PAINEL, buscarFaq } from "../../src/lib/painel-faq";

test("sem busca, todos os tópicos aparecem", () => {
  expect(buscarFaq("")).toHaveLength(FAQ_PAINEL.length);
});

test("a busca associa o que foi digitado aos tópicos, sem depender de acento ou da palavra inteira", () => {
  expect(buscarFaq("dominio")[0]?.id).toBe("dominio");
  expect(buscarFaq("dom").some((t) => t.id === "dominio")).toBe(true);
  expect(buscarFaq("aplicativo celular")[0]?.id).toBe("dispositivos");
  expect(buscarFaq("pixel")[0]?.id).toBe("pixels");
  expect(buscarFaq("temperatura quente")[0]?.id).toBe("equipe-temperatura");
});

test("busca sem relação com o sistema não retorna tópicos", () => {
  expect(buscarFaq("xyzabc")).toEqual([]);
});

test("a resposta oficial sobre dispositivos é a aprovada pelo owner", () => {
  expect(FAQ_PAINEL.find((t) => t.id === "dispositivos")?.resposta).toBe(
    "Sim! O Real One é 100% web e responsivo, adaptando-se perfeitamente a smartphones, tablets e computadores diretamente pelo navegador, sem precisar instalar nada das lojas de aplicativos.",
  );
});

test("cada tópico tem identificador único, pergunta e resposta", () => {
  expect(new Set(FAQ_PAINEL.map((t) => t.id)).size).toBe(FAQ_PAINEL.length);
  for (const t of FAQ_PAINEL) { expect(t.pergunta.length).toBeGreaterThan(10); expect(t.resposta.length).toBeGreaterThan(40); }
});
