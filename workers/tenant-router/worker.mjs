// src/lib/domains/tenant-router-contract.ts
var ROUTER_SECRET_MIN_LENGTH = 32;
var ROUTER_HEADERS = {
  host: "x-realone-router-host",
  timestamp: "x-realone-router-time",
  signature: "x-realone-router-signature"
};
function routerHostname(value) {
  if (value.length > 253 || value !== value.toLowerCase() || !value.includes(".")) return null;
  const labels = value.split(".");
  if (!labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null;
  if (/^[\d.]+$/.test(value) || value.endsWith(".lovable.app") || value.endsWith(".workers.dev")) return null;
  return value;
}
function routerSigningPayload(url, method, host, timestamp) {
  return JSON.stringify(["realone-router-v1", url.origin, method, host, url.pathname, url.search, timestamp]);
}
async function routerKey(secret) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signRouterRequest(secret, payload) {
  const signature = await crypto.subtle.sign("HMAC", await routerKey(secret), new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// src/lib/adhesion/tenant-slug.ts
var RESERVED_TENANT_SLUGS = /* @__PURE__ */ new Set([
  "admin",
  "anuncie",
  "api",
  "app",
  "auth",
  "blog",
  "contato",
  "contratar",
  "demonstracao",
  "design-system",
  "email",
  "imoveis",
  "imovel",
  "invitations",
  "lancamentos",
  "lovable",
  "lp",
  "p",
  "pagamento",
  "planos",
  "plataforma",
  "privacidade",
  "reset-password",
  "sitemap",
  "sobre",
  "super",
  "unsubscribe",
  "www",
  "realone",
  "suporte"
]);

// src/lib/domains/platform-address.ts
var PLATFORM_ADDRESS_BASE = "realone.com.br";
var RESERVED_INFRA_LABELS = /* @__PURE__ */ new Set([
  "origin",
  "sites",
  "notify",
  "send",
  "rsend",
  "mail",
  "webmail",
  "smtp",
  "imap",
  "pop",
  "ftp",
  "ns1",
  "ns2",
  "cdn",
  "static",
  "assets",
  "status",
  "painel",
  "portal",
  "demo",
  "dev",
  "hml",
  "staging",
  "teste",
  "test",
  "autodiscover",
  "autoconfig",
  "plataforma",
  "site",
  "ajuda",
  "help",
  "blog",
  "loja",
  "pagamentos",
  "billing"
]);
var LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])$/;
function isReservedPlatformLabel(label) {
  return RESERVED_TENANT_SLUGS.has(label) || RESERVED_INFRA_LABELS.has(label);
}
function isValidPlatformLabel(label) {
  return LABEL_RE.test(label) && !label.includes("--") && !isReservedPlatformLabel(label);
}
function platformLabelFromHost(host) {
  const suffix = `.${PLATFORM_ADDRESS_BASE}`;
  if (!host.endsWith(suffix)) return null;
  const label = host.slice(0, -suffix.length);
  return isValidPlatformLabel(label) ? label : null;
}

// workers/tenant-router/index.ts
async function routeTenantRequest(request, env, upstreamFetch = fetch) {
  const incoming = new URL(request.url);
  if (incoming.protocol !== "https:") {
    incoming.protocol = "https:";
    return Response.redirect(incoming.toString(), 308);
  }
  const host = routerHostname(incoming.hostname);
  if (!host || host === PLATFORM_ADDRESS_BASE || host.endsWith(`.${PLATFORM_ADDRESS_BASE}`) && !platformLabelFromHost(host)) {
    return new Response("Endere\xE7o indispon\xEDvel", { status: 404 });
  }
  if (request.headers.get("upgrade")) return new Response("Protocolo n\xE3o suportado", { status: 426 });
  if (!env.TENANT_ROUTER_SECRET || env.TENANT_ROUTER_SECRET.length < ROUTER_SECRET_MIN_LENGTH) return new Response("Conex\xE3o n\xE3o configurada", { status: 503 });
  let origin;
  try {
    origin = new URL(env.TENANT_ROUTER_ORIGIN);
  } catch {
    return new Response("Conex\xE3o n\xE3o configurada", { status: 503 });
  }
  if (origin.protocol !== "https:" || origin.origin !== env.TENANT_ROUTER_ORIGIN || origin.username || origin.password || origin.hostname === host) {
    return new Response("Conex\xE3o n\xE3o configurada", { status: 503 });
  }
  const target = new URL(origin);
  target.pathname = incoming.pathname;
  target.search = incoming.search;
  const headers = new Headers(request.headers);
  for (const name of [...Object.values(ROUTER_HEADERS), "host", "forwarded", "x-forwarded-host", "x-tenant-id", "x-forwarded-proto", "x-forwarded-for"]) headers.delete(name);
  const timestamp = String(Date.now());
  headers.set(ROUTER_HEADERS.host, host);
  headers.set(ROUTER_HEADERS.timestamp, timestamp);
  headers.set(ROUTER_HEADERS.signature, await signRouterRequest(env.TENANT_ROUTER_SECRET, routerSigningPayload(target, request.method, host, timestamp)));
  headers.set("cache-control", "no-cache, no-store");
  const outgoing = new Request(target.toString(), new Request(request, { headers, redirect: "manual" }));
  let response;
  try {
    response = await upstreamFetch(outgoing, { redirect: "manual", cf: { cacheTtl: 0, cacheEverything: false } });
  } catch {
    return new Response("Site temporariamente indispon\xEDvel", { status: 502 });
  }
  const resultHeaders = new Headers(response.headers);
  resultHeaders.set("cache-control", "private, no-store");
  resultHeaders.delete("cdn-cache-control");
  resultHeaders.delete("cloudflare-cdn-cache-control");
  for (const name of Object.values(ROUTER_HEADERS)) resultHeaders.delete(name);
  const location = resultHeaders.get("location");
  if (location) {
    const redirect = new URL(location, incoming);
    if (redirect.origin === origin.origin) {
      redirect.hostname = host;
      redirect.port = "";
      resultHeaders.set("location", redirect.toString());
    }
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: resultHeaders });
}
var index_default = {
  fetch(request, env) {
    return routeTenantRequest(request, env);
  }
};
export {
  index_default as default,
  routeTenantRequest
};
