import { afterEach, expect, test } from "bun:test";
import { lookupPostalCode } from "../../src/components/demo/interactive/postal-lookup";

const original = globalThis.fetch;
afterEach(() => { globalThis.fetch = original; });
const response = { cep: "30130-010", logradouro: "Avenida Afonso Pena", bairro: "Centro", localidade: "Belo Horizonte", uf: "MG" };
function mockResponse(data: unknown, status = 200) {
  globalThis.fetch = (async () => new Response(JSON.stringify(data), { status })) as typeof fetch;
}

test("o CEP de oito dígitos preenche logradouro, bairro, cidade e UF", async () => {
  mockResponse(response);
  expect(await lookupPostalCode("30130-010", new AbortController().signal)).toEqual({ street: "Avenida Afonso Pena", district: "Centro", city: "Belo Horizonte", region: "MG" });
});
test("CEP incompleto não dispara consulta externa", async () => {
  let calls = 0;
  globalThis.fetch = (async () => { calls++; return new Response("{}"); }) as typeof fetch;
  await expect(lookupPostalCode("30130", new AbortController().signal)).rejects.toThrow();
  expect(calls).toBe(0);
});
test("CEP inexistente informa falha sem inventar endereço", async () => {
  mockResponse({ erro: true });
  await expect(lookupPostalCode("00000-000", new AbortController().signal)).rejects.toThrow();
});
test("uma resposta referente a outro CEP é rejeitada", async () => {
  mockResponse({ ...response, cep: "01001-000" });
  await expect(lookupPostalCode("30130-010", new AbortController().signal)).rejects.toThrow();
});
test("CEP geral de cidade mantém logradouro e bairro disponíveis para completar", async () => {
  mockResponse({ ...response, logradouro: "", bairro: "" });
  const address = await lookupPostalCode("30130-010", new AbortController().signal);
  expect(address.street).toBe("");
  expect(address.district).toBe("");
  expect(address.city).toBe("Belo Horizonte");
});
test("indisponibilidade do provedor não produz dados de endereço", async () => {
  mockResponse({}, 503);
  await expect(lookupPostalCode("30130-010", new AbortController().signal)).rejects.toThrow();
});
test("cancelar a consulta cancela a requisição anterior", async () => {
  globalThis.fetch = ((_url: unknown, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
  })) as typeof fetch;
  const controller = new AbortController();
  const pending = lookupPostalCode("30130-010", controller.signal);
  controller.abort();
  await expect(pending).rejects.toThrow();
});
test("somente o CEP é enviado ao provedor sem cookies ou referência da página", async () => {
  let url = "";
  let options: RequestInit | undefined;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    url = String(input); options = init; return new Response(JSON.stringify(response));
  }) as typeof fetch;
  await lookupPostalCode("30130-010", new AbortController().signal);
  expect(url).toBe("https://viacep.com.br/ws/30130010/json/");
  expect(options?.credentials).toBe("omit");
  expect(options?.referrerPolicy).toBe("no-referrer");
});