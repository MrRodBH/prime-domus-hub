import { describe, expect, it } from "vitest";
import { resolveP0HomologationEntry } from "../../src/lib/p0-homologation-entry";
import { shouldRedirectToPlatformAccess, loadRequiredPublicRootDataForPath } from "../../src/lib/public-tenant-read-guards";

describe("platform presentation page", () => {
  it("restores the demonstration entry without changing the official hostname", () => {
    expect(resolveP0HomologationEntry("https://realone.com.br/")).toBe("https://realone.com.br/demonstracao");
    expect(resolveP0HomologationEntry("https://www.realone.com.br/")).toBe("https://www.realone.com.br/demonstracao");
    expect(resolveP0HomologationEntry("https://prime-domus-hub.lovable.app/")).toBe("https://prime-domus-hub.lovable.app/demonstracao");
    expect(resolveP0HomologationEntry("https://origin.realone.com.br/", "realone.com.br")).toBe("https://realone.com.br/demonstracao");
  });
  it("does not change tenant domains or existing SaaS paths", () => {
    expect(resolveP0HomologationEntry("https://rmprimeimoveis.com.br/")).toBeNull();
    expect(resolveP0HomologationEntry("https://cliente.realone.com.br/")).toBeNull();
    expect(resolveP0HomologationEntry("https://realone.com.br/plataforma")).toBeNull();
    expect(resolveP0HomologationEntry("https://realone.com.br/demonstracao")).toBeNull();
    expect(resolveP0HomologationEntry("https://realone.com.br/auth")).toBeNull();
    expect(resolveP0HomologationEntry("https://realone.com.br/super")).toBeNull();
  });
  it("loads no company settings or tracking", async () => {
    let reads = 0;
    const load = async () => { reads++; return {}; };
    expect(await loadRequiredPublicRootDataForPath("/plataforma", load, load)).toBeNull();
    expect(reads).toBe(0);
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