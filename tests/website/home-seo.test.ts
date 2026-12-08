import { expect, test } from "bun:test";
import {
  HOME_FALLBACK_DESCRIPTION,
  HOME_FALLBACK_TITLE_SUFFIX,
  PLATFORM_DESCRIPTION,
  PLATFORM_TITLE,
  resolveHomeSeo,
} from "../../src/lib/home-seo";

test("plataforma sem tenant apresenta o Real One com IA", () => {
  const seo = resolveHomeSeo(null);
  expect(seo.title).toBe("Real One — Plataforma de Gestão e Tecnologia com IA para Imobiliárias");
  expect(seo.title).toBe(PLATFORM_TITLE);
  expect(seo.description).toContain("IA");
  for (const recurso of [
    "site e domínio próprios",
    "CMS",
    "cadastro de imóveis",
    "portais",
    "CRM e gestão de leads",
    "landing pages",
    "campanhas",
    "agenda",
    "KPIs",
  ]) {
    expect(seo.description).toContain(recurso);
  }
  // Google corta descrições acima de ~160 caracteres.
  expect(seo.description.length).toBeLessThanOrEqual(160);
  expect(seo.description).toBe(PLATFORM_DESCRIPTION);
});

test("empresa sem SEO configurado usa o próprio nome e uma copy neutra", () => {
  const seo = resolveHomeSeo({ seoTitle: "", seoDescription: "", name: "Imobiliária Exemplo" });
  expect(seo.title).toBe(`Imobiliária Exemplo — ${HOME_FALLBACK_TITLE_SUFFIX}`);
  expect(resolveHomeSeo({ seoTitle: "", seoDescription: "" }).title).toBe(`Imobiliária — ${HOME_FALLBACK_TITLE_SUFFIX}`);
  expect(seo.title).not.toContain("RM Prime");
  expect(seo.description).toBe(HOME_FALLBACK_DESCRIPTION);
});

test("SEO preenchido pelo tenant tem prioridade sobre a copy padrão", () => {
  const seo = resolveHomeSeo({ seoTitle: "Imobiliária Exemplo", seoDescription: "Casos à venda." });
  expect(seo.title).toBe("Imobiliária Exemplo");
  expect(seo.description).toBe("Casos à venda.");
});

test("copy da plataforma não menciona a marca nem os bairros de um tenant", () => {
  expect(PLATFORM_TITLE).not.toContain("RM Prime");
  expect(PLATFORM_DESCRIPTION).not.toContain("Lourdes");
});
