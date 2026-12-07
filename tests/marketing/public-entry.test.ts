import { describe, expect, it } from "vitest";
import { resolveP0HomologationEntry } from "../../src/lib/p0-homologation-entry";
import { PLATFORM_FEATURES } from "../../src/lib/platform-landing";
import { shouldRedirectToPlatformAccess, loadRequiredPublicRootDataForPath } from "../../src/lib/public-tenant-read-guards";

describe("platform presentation page", () => {
  it("is the entry of the SaaS host and never of a company domain", () => {
    expect(resolveP0HomologationEntry("https://realone.com.br/")).toBe("https://realone.com.br/plataforma");
    expect(resolveP0HomologationEntry("https://www.realone.com.br/")).toBe("https://www.realone.com.br/plataforma");
    expect(resolveP0HomologationEntry("https://rmprimeimoveis.com.br/")).toBeNull();
    expect(resolveP0HomologationEntry("https://realone.com.br/plataforma")).toBeNull();
  });
  it("loads no company settings or tracking", async () => {
    let reads = 0;
    const load = async () => { reads++; return {}; };
    expect(await loadRequiredPublicRootDataForPath("/plataforma", load, load)).toBeNull();
    expect(reads).toBe(0);
  });
  it("presents the eleven resources included in the plans", () => {
    expect(PLATFORM_FEATURES.map((feature) => feature.name)).toEqual([
      "Website", "Domínio próprio", "CMS", "Cadastro de imóveis", "Portais imobiliários", "CRM",
      "Gestão de leads", "Landing pages", "Campanhas e integrações de anúncios",
      "Insights e KPIs com IA", "Agenda e atividades",
    ]);
  });
});

describe("unbound preview entry", () => {
  it("routes only the unbound development homepage to platform access", () => {
    expect(shouldRedirectToPlatformAccess("/", "unmapped_development_host")).toBe(true);
  });
  it("does not redirect a resolved company homepage", () => {
    expect(shouldRedirectToPlatformAccess("/", null)).toBe(false);
  });
  it("keeps invalid, absent and unmapped Workers hosts fail-closed", () => {
    for (const reason of ["absent_host", "invalid_host", "unmapped_preview_host"]) {
      expect(shouldRedirectToPlatformAccess("/", reason)).toBe(false);
    }
  });
  it("does not reroute company content or authenticated navigation", () => {
    for (const path of ["/imoveis", "/p/oferta", "/lp/oferta", "/rmprime/admin", "/super", "/auth"]) {
      expect(shouldRedirectToPlatformAccess(path, "unmapped_development_host")).toBe(false);
    }
  });
  it("platform access loads no public company settings or tracking", async () => {
    let reads = 0;
    const load = async () => { reads++; return {}; };
    expect(await loadRequiredPublicRootDataForPath("/auth", load, load)).toBeNull();
    expect(reads).toBe(0);
  });
});