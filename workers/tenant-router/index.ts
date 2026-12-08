import { ROUTER_HEADERS, ROUTER_SECRET_MIN_LENGTH, routerHostname, routerSigningPayload, signRouterRequest } from "../../src/lib/domains/tenant-router-contract";
import { PLATFORM_ADDRESS_BASE, platformLabelFromHost } from "../../src/lib/domains/platform-address";

export interface TenantRouterEnv {
  TENANT_ROUTER_SECRET: string;
  TENANT_ROUTER_ORIGIN: string;
}

/** Reverse proxy only. No queue, cron, DNS API, database, or activation authority. */
export async function routeTenantRequest(request: Request, env: TenantRouterEnv, upstreamFetch: typeof fetch = fetch): Promise<Response> {
  const incoming = new URL(request.url);
  if (incoming.protocol !== "https:") {
    incoming.protocol = "https:";
    return Response.redirect(incoming.toString(), 308);
  }
  const host = routerHostname(incoming.hostname);
  // Under the platform zone only a customer ready address (one valid, non-reserved label) is routed.
  if (!host || host === PLATFORM_ADDRESS_BASE || (host.endsWith(`.${PLATFORM_ADDRESS_BASE}`) && !platformLabelFromHost(host))) {
    return new Response("Endereço indisponível", { status: 404 });
  }
  if (request.headers.get("upgrade")) return new Response("Protocolo não suportado", { status: 426 });
  if (!env.TENANT_ROUTER_SECRET || env.TENANT_ROUTER_SECRET.length < ROUTER_SECRET_MIN_LENGTH) return new Response("Conexão não configurada", { status: 503 });
  let origin: URL;
  try { origin = new URL(env.TENANT_ROUTER_ORIGIN); } catch { return new Response("Conexão não configurada", { status: 503 }); }
  if (origin.protocol !== "https:" || origin.origin !== env.TENANT_ROUTER_ORIGIN || origin.username || origin.password || origin.hostname === host) {
    return new Response("Conexão não configurada", { status: 503 });
  }
  // Assign path separately: a path starting // must never select another origin.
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
  let response: Response;
  try {
    response = await upstreamFetch(outgoing, { redirect: "manual", cf: { cacheTtl: 0, cacheEverything: false } } as RequestInit);
  } catch { return new Response("Site temporariamente indisponível", { status: 502 }); }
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

export default {
  fetch(request: Request, env: TenantRouterEnv): Promise<Response> {
    return routeTenantRequest(request, env);
  },
};