/** Shared wire protocol only; no tenant ids, credentials or network calls. */
export const ROUTER_SECRET_MIN_LENGTH = 32;
export const ROUTER_HEADERS = {
  host: "x-realone-router-host",
  timestamp: "x-realone-router-time",
  signature: "x-realone-router-signature",
} as const;

export function routerHostname(value: string): string | null {
  if (value.length > 253 || value !== value.toLowerCase() || !value.includes(".")) return null;
  const labels = value.split(".");
  if (!labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null;
  if (/^[\d.]+$/.test(value) || value.endsWith(".lovable.app") || value.endsWith(".workers.dev")) return null;
  return value;
}

export function routerSigningPayload(url: URL, method: string, host: string, timestamp: string): string {
  return JSON.stringify(["realone-router-v1", url.origin, method, host, url.pathname, url.search, timestamp]);
}

export async function routerKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function signRouterRequest(secret: string, payload: string): Promise<string> {
  const signature = await crypto.subtle.sign("HMAC", await routerKey(secret), new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function verifyRouterRequest(secret: string, payload: string, signature: string): Promise<boolean> {
  if (!/^[a-f0-9]{64}$/.test(signature)) return false;
  const bytes = Uint8Array.from(signature.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
  return crypto.subtle.verify("HMAC", await routerKey(secret), bytes, new TextEncoder().encode(payload));
}