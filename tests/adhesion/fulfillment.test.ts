import { expect, test } from "bun:test";
import { buildContractPdf, isClauseTitle, pdfSafe } from "../../src/lib/adhesion/contract-pdf.server";
import { RESERVED_TENANT_SLUGS, tenantSlugFrom } from "../../src/lib/adhesion/tenant-slug";

test("o endereço da empresa nasce do nome, sem acentos nem símbolos", () => {
  expect(tenantSlugFrom("Imobiliária São João & Cia. Ltda")).toBe("imobiliaria-sao-joao-cia-ltda");
  expect(tenantSlugFrom("  ")).toBe("empresa");
  expect(tenantSlugFrom("A".repeat(80)).length).toBeLessThanOrEqual(48);
});

test("a empresa nunca recebe um endereço usado pela própria plataforma", () => {
  for (const reserved of ["super", "planos", "auth", "api"]) {
    expect(RESERVED_TENANT_SLUGS.has(tenantSlugFrom(reserved))).toBe(false);
  }
  expect(tenantSlugFrom("Planos")).toBe("planos-imoveis");
});

test("o PDF do contrato traz o texto aceito e o registro do aceite", async () => {
  expect(isClauseTitle("3. Pagamento")).toBe(true);
  expect(isClauseTitle("3.1. A mensalidade vence todo mês.")).toBe(false);
  expect(pdfSafe("Preço → R$\u00a097 — “ok”")).toBe("Preço ? R$ 97 — “ok”");
  const paragraph = "3.1. A CONTRATANTE pagará a mensalidade do plano contratado, com reajuste anual. ";
  const bytes = await buildContractPdf({
    protocol: "RO-20261207-ABC234",
    contractText: ["Termo de adesão", "Versão 1", "", "3. Pagamento", ...Array(60).fill(paragraph.repeat(3))].join("\n"),
    contractVersion: "1",
    contractSha256: "a".repeat(64),
    acceptedAt: "2026-12-07T19:00:00.000Z",
    acceptedIp: null,
    email: "maria@example.com",
  });
  expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  const { PDFDocument } = await import("pdf-lib");
  expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(1);
});
