import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./run-website-configuration-catalog-specs.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const registry = read("./src/lib/api/configuration-registry.ts");
const cms = read("./src/lib/api/tenant-cms.functions.ts");
const wizard = read("./src/components/site-builder/WebsiteSetupWizard.tsx");
const route = read("./src/routes/_authenticated.admin.site.tsx");
const tenantRoute = read("./src/routes/_authenticated.$tenantSlug.admin.tsx");
const tenantApi = read("./src/lib/api/tenant.functions.ts");
const contexts = read("./src/components/workspace/contexts.ts");
const publicRootGuards = read("./src/lib/public-tenant-read-guards.ts");

for (const key of ["website_setup_status", "website_setup_step", "website_theme", "logo_alignment", "website_selected_pages", "website_preview_viewport"]) {
  assert.match(registry, new RegExp(`\\"${key}\\"`), `registry missing ${key}`);
}
assert.match(cms, /middleware\(\[requireTenant\]\)/);
assert.doesNotMatch(cms.match(/export const provisionTenantWebsiteDrafts[\s\S]*?publication: "explicit_only"/)?.[0] ?? "", /tenantId:\s*z\./);
assert.match(cms, /\.eq\("tenant_id", auth\.tenantId\)/);
assert.match(cms, /cms_page_slug_conflict/);
assert.match(cms, /status: "draft"/);
assert.match(cms, /seo: \{ noindex: true \}/);
assert.doesNotMatch(wizard, /localStorage|sessionStorage/);
assert.match(wizard, /Salvar e continuar/);
assert.match(wizard, /Publicar site/);
assert.match(wizard, /nada vai ao ar sem a sua confirmação/);
// Owner decision 2026-12-08: the builder publishes by itself, always behind an explicit confirmation dialog
// and through the permission-checked publication function; drafts are saved first.
assert.match(wizard, /publishTenantConfiguration/);
assert.match(wizard, /<AlertDialog open=\{confirming\}/);
assert.match(wizard, /if \(publish\) await publishFn/);
assert.match(route, /<WebsiteSetupWizard \/>/);
assert.match(tenantRoute, /params\.tenantSlug !== tenant\.slug/);
assert.match(tenantRoute, /meuTenantWorkspace/);
assert.doesNotMatch(tenantRoute, /meuAcessoAdmin|meuAcessoSuperAdmin/);
assert.match(tenantRoute, /supabase\.auth\.getUser/);
assert.match(tenantRoute, /loginNavigation\(location\.pathname, location\.searchStr\)/);
assert.match(tenantApi, /middleware\(\[requireTenant\]\)/);
assert.match(tenantApi, /\.eq\("id", context\.tenant\.tenantId\)/);
assert.match(contexts, /root: "\/admin\/site"/);
assert.match(contexts, /label: "Website"/);
assert.match(publicRootGuards, /tenantScopedAdminPath/);
assert.ok(publicRootGuards.includes(String.raw`/^\/[^/]+\/(?:admin|auth)(?:\/|$)/`));
console.log("P0 website builder architecture specs: PASS");
