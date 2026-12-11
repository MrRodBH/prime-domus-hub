import { expect, test } from "bun:test";
import {
  SITE_PALETTES, SITE_PALETTE_IDS, SITE_TEMPLATES, SITE_TEMPLATE_IDS, colorsFromConfiguration,
  isHexColor, paletteToConfiguration, readableOn,
} from "../../src/lib/site-templates/catalog";
import { modelFromSnapshot } from "../../src/lib/site-templates/model";
import { builderErrorMessage, normalizeSocialInput, publishBlockers } from "../../src/lib/site-templates/builder";
import { isSitePreviewModel } from "../../src/lib/site-templates/preview-channel";
import { normalizeConfigurationSnapshot, validateConfigurationSnapshot } from "../../src/lib/api/configuration-registry";

test("o cliente escolhe entre exatamente 6 modelos e 6 paletas, sem opção em branco", () => {
  expect(SITE_TEMPLATE_IDS).toHaveLength(6);
  expect(SITE_PALETTE_IDS).toHaveLength(6);
  for (const id of SITE_TEMPLATE_IDS) {
    expect(SITE_TEMPLATES[id].name.length).toBeGreaterThan(0);
    expect(SITE_PALETTE_IDS).toContain(SITE_TEMPLATES[id].palette);
  }
  for (const id of SITE_PALETTE_IDS) expect(Object.values(SITE_PALETTES[id].colors).every(isHexColor)).toBe(true);
});

test("cada modelo e cada paleta são aceitos pela validação da configuração", () => {
  for (const template of SITE_TEMPLATE_IDS) for (const palette of SITE_PALETTE_IDS) {
    const snapshot = { ...normalizeConfigurationSnapshot({}), website_theme: template, website_palette: palette, ...paletteToConfiguration(SITE_PALETTES[palette].colors) };
    expect(validateConfigurationSnapshot(snapshot).valid).toBe(true);
  }
  expect(validateConfigurationSnapshot({ ...normalizeConfigurationSnapshot({}), website_theme: "em_branco" }).valid).toBe(false);
});

test("a cor de destaque livre substitui só o destaque da paleta", () => {
  const base = SITE_PALETTES.oceano.colors;
  const config = paletteToConfiguration(base, "#AA0033");
  expect(config.accent_color).toBe("#aa0033");
  expect(config.link_color).toBe("#aa0033");
  expect(config.primary_color).toBe(base.primary);
  expect(colorsFromConfiguration({ website_theme: "urbano", website_palette: "oceano", ...config }).accent).toBe("#aa0033");
  expect(paletteToConfiguration(base, "vermelho").accent_color).toBe(base.accent);
});

test("texto sobre cor escura fica claro e sobre cor clara fica escuro", () => {
  expect(readableOn("#0e0e10")).toBe("#ffffff");
  expect(readableOn("#faf7f2")).toBe("#141414");
});

test("a prévia usa só as páginas ativadas no menu e o conteúdo digitado", () => {
  const model = modelFromSnapshot({
    website_theme: "editorial", trade_name: "Imobiliária Exemplo", website_selected_pages: ["inicio", "contato"],
    home_hero: { title_lines: ["Viva bem"], cta_primary: "" },
  }, { logoUrl: null, heroUrl: null });
  expect(model.templateId).toBe("editorial");
  expect(model.menu.map((m) => m.label)).toEqual(["Início", "Contato"]);
  expect(model.hero.title).toBe("Viva bem");
  expect(model.hero.cta).toBe("Ver imóveis");
  expect(model.preview).toBe(true);
  expect(isSitePreviewModel(model)).toBe(true);
  expect(isSitePreviewModel({ ...model, logoUrl: "javascript:alert(1)" })).toBe(false);
});

test("redes sociais aceitam @perfil e viram endereço completo", () => {
  expect(normalizeSocialInput("instagram", "@minhaimob")).toBe("https://www.instagram.com/minhaimob");
  expect(normalizeSocialInput("facebook", "facebook.com/minhaimob")).toBe("https://facebook.com/minhaimob");
  expect(normalizeSocialInput("instagram", "https://www.instagram.com/x")).toBe("https://www.instagram.com/x");
  expect(normalizeSocialInput("instagram", "  ")).toBe("");
});

test("publicar exige nome, ao menos uma página e ao menos um contato", () => {
  expect(publishBlockers({ trade_name: "", website_selected_pages: [], whatsapp: "" })).toHaveLength(3);
  expect(publishBlockers({ trade_name: "Imob", website_selected_pages: ["inicio"], whatsapp: "31 98888-0000" })).toHaveLength(0);
});

test("erros técnicos viram frases compreensíveis", () => {
  expect(builderErrorMessage(new Error("configuration_invalid_social_host:instagram"))).toContain("Instagram");
  expect(builderErrorMessage(new Error("xyz_unknown_code"))).not.toContain("xyz_unknown_code");
});
