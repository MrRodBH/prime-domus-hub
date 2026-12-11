import { ROUTER_HEADERS, ROUTER_SECRET_MIN_LENGTH, routerHostname, routerSigningPayload, verifyRouterRequest } from "./tenant-router-contract";

export class TenantRouterIngressError extends Error {
  constructor() { super("tenant_router_request_denied"); }
}

/** Verify before changing URL/Host. Plain forwarded headers never establish authority. */
export async function acceptTenantRouterRequest(
  request: Request,
  config: { secret?: unknown; origin?: unknown },
  now = Date.now(),
): Promise<Request> {
  const host = request.headers.get(ROUTER_HEADERS.host);
  const timestamp = request.headers.get(ROUTER_HEADERS.timestamp);
  const signature = request.headers.get(ROUTER_HEADERS.signature);
  if (host === null && timestamp === null && signature === null) return request;
  const deny = () => { throw new TenantRouterIngressError(); };
  if (typeof config.secret !== "string" || config.secret.length < ROUTER_SECRET_MIN_LENGTH || typeof config.origin !== "string") return deny();
  const url = new URL(request.url);
  const origin = new URL(config.origin);
  if (origin.protocol !== "https:" || origin.origin !== config.origin || url.origin !== origin.origin) return deny();
  if (!host || !routerHostname(host) || !timestamp || !/^\d{13}$/.test(timestamp) || !signature) return deny();
  if (Math.abs(now - Number(timestamp)) > 30_000) return deny();
  if (!await verifyRouterRequest(config.secret, routerSigningPayload(url, request.method, host, timestamp), signature)) return deny();

  const headers = new Headers(request.headers);
  for (const name of Object.values(ROUTER_HEADERS)) headers.delete(name);
  headers.delete("forwarded");
  headers.delete("x-forwarded-host");
  headers.delete("x-tenant-id");
  headers.set("host", host);
  headers.set("x-forwarded-proto", "https");
  url.hostname = host;
  url.port = "";
  return new Request(url.toString(), new Request(request, { headers }));
}