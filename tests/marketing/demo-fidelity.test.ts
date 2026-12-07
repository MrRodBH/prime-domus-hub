import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { PAINEL_MENU } from "../../src/components/workspace/PainelFrame";

test("painel da empresa e demonstração compartilham os 11 módulos aprovados, na mesma ordem", () => {
  expect(PAINEL_MENU.map((i) => i.rotulo)).toEqual(["Dashboard", "CRM", "Imóveis", "Blog", "Campanhas", "Landing pages", "Conteúdo do site", "Simulação SFH", "Marketing", "Follow CRs", "Usuários"]);
  for (const arquivo of ["src/components/workspace/TenantPainelShell.tsx", "src/components/demo/tenant/TenantDemoWorkspace.tsx"]) {
    const fonte = readFileSync(arquivo, "utf8");
    expect(fonte).toContain("<PainelFrame");
    expect(fonte).toContain("PAINEL_MENU");
  }
});

test("a demonstração usa o dashboard do painel real e nunca a marca de um cliente", () => {
  const fonte = readFileSync("src/components/demo/tenant/TenantDemoWorkspace.tsx", "utf8") + readFileSync("src/components/demo/tenant/demo-tenant-data.ts", "utf8");
  expect(fonte).toContain("OperationalDashboardView");
  expect(fonte.toLowerCase()).not.toContain("rm prime");
  expect(fonte.toLowerCase()).not.toContain("rmprime");
});
