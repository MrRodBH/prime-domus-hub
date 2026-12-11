import assert from 'node:assert/strict';
import { build } from 'esbuild';

async function moduleAt(path) {
  const result = await build({ entryPoints: [path], bundle: true, platform: 'node', format: 'esm', write: false });
  const output = result.outputFiles[0];
  assert.ok(output);
  return import('data:text/javascript;base64,' + Buffer.from(output.text).toString('base64'));
}
const { routeTenantRequest, default: worker } = await moduleAt('workers/tenant-router/index.ts');
const { acceptTenantRouterRequest } = await moduleAt('src/lib/domains/tenant-router-ingress.server.ts');
// Fixture key only; no external service or secret store receives it.
const env = { TENANT_ROUTER_SECRET: 'fixture-router-test-only-'.repeat(4), TENANT_ROUTER_ORIGIN: 'https://shared-origin.example.com' };
const config = { secret: env.TENANT_ROUTER_SECRET, origin: env.TENANT_ROUTER_ORIGIN };
const saved = [];
let cases = 0;
const upstream = async (request) => {
  assert.equal(new URL(request.url).origin, env.TENANT_ROUTER_ORIGIN);
  assert.equal(request.headers.get('x-forwarded-host'), null);
  assert.equal(request.headers.get('x-tenant-id'), null);
  saved.push(request.clone());
  const accepted = await acceptTenantRouterRequest(request, config);
  const hostname = new URL(accepted.url).hostname;
  assert.equal(accepted.headers.get('host'), hostname);
  assert.equal(accepted.headers.get('x-realone-router-signature'), null);
  assert.equal(accepted.headers.get('x-tenant-id'), null);
  return new Response(JSON.stringify({ hostname, path: new URL(accepted.url).pathname, query: new URL(accepted.url).search }), {
    headers: { 'content-type': 'application/json', 'cdn-cache-control': 'public,max-age=3600' },
  });
};
for (const hostname of ['alpha-realty.example', 'beta-realty.example', 'gamma-realty.example']) {
  const response = await routeTenantRequest(new Request(`https://${hostname}/imoveis?tipo=casa`, {
    headers: { 'x-forwarded-host': 'victim.example', 'x-tenant-id': 'victim', 'x-realone-router-signature': 'forged' },
  }), env, upstream);
  assert.deepEqual(await response.json(), { hostname, path: '/imoveis', query: '?tipo=casa' });
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('cdn-cache-control'), null);
  cases++;
}
const signed = saved[0];
assert.ok(signed);
// Non-secret boundary fixtures exercise both sides of the same wire contract.
const minimumEnv = { ...env, TENANT_ROUTER_SECRET: 'a'.repeat(32) };
assert.equal((await routeTenantRequest(new Request('https://alpha-realty.example/'), minimumEnv, async (request) => {
  const accepted = await acceptTenantRouterRequest(request, { secret: minimumEnv.TENANT_ROUTER_SECRET, origin: minimumEnv.TENANT_ROUTER_ORIGIN });
  assert.equal(new URL(accepted.url).hostname, 'alpha-realty.example');
  await assert.rejects(() => acceptTenantRouterRequest(request.clone(), { secret: 'b'.repeat(32), origin: minimumEnv.TENANT_ROUTER_ORIGIN }));
  await assert.rejects(() => acceptTenantRouterRequest(request.clone(), { secret: 'a'.repeat(31), origin: minimumEnv.TENANT_ROUTER_ORIGIN }));
  return new Response('accepted');
})).status, 200); cases++;
assert.equal((await routeTenantRequest(new Request('https://alpha-realty.example/'), { ...env, TENANT_ROUTER_SECRET: 'a'.repeat(31) }, () => { throw Error('must not fetch'); })).status, 503); cases++;
for (const [name, value] of [['x-realone-router-host', 'victim.example'], ['x-realone-router-time', '1700000000000'], ['x-realone-router-signature', '0'.repeat(64)]]) {
  const headers = new Headers(signed.headers); headers.set(name, value);
  await assert.rejects(() => acceptTenantRouterRequest(new Request(signed.url, { headers }), config)); cases++;
}
await assert.rejects(() => acceptTenantRouterRequest(new Request(signed.url + '&tampered=1', { headers: signed.headers }), config)); cases++;
await assert.rejects(() => acceptTenantRouterRequest(new Request(signed.url, { method: 'POST', headers: signed.headers }), config)); cases++;
await assert.rejects(() => acceptTenantRouterRequest(new Request('https://other-origin.example/imoveis?tipo=casa', { headers: signed.headers }), config)); cases++;
await assert.rejects(() => acceptTenantRouterRequest(signed.clone(), {})); cases++;
const unsigned = new Request(env.TENANT_ROUTER_ORIGIN, { headers: { 'x-forwarded-host': 'victim.example' } });
assert.equal(await acceptTenantRouterRequest(unsigned, config), unsigned); cases++;
await routeTenantRequest(new Request('https://alpha-realty.example//attacker.example/private'), env, upstream);
assert.equal(new URL(saved.at(-1).url).origin, env.TENANT_ROUTER_ORIGIN); cases++;
let body;
await routeTenantRequest(new Request('https://alpha-realty.example/save', { method: 'POST', body: 'real-input', headers: { 'content-type': 'text/plain' } }), env, async (r) => {
  const accepted = await acceptTenantRouterRequest(r, config); body = await accepted.text(); return new Response('saved');
});
assert.equal(body, 'real-input'); cases++;
const redirect = await routeTenantRequest(new Request('https://www.alpha-realty.example/imoveis?a=1'), env, async () => new Response(null, {
  status: 308, headers: { location: 'https://alpha-realty.example/imoveis?a=1' },
}));
assert.equal(redirect.headers.get('location'), 'https://alpha-realty.example/imoveis?a=1'); cases++;
const originRedirect = await routeTenantRequest(new Request('https://alpha-realty.example/auth'), env, async () => new Response(null, {
  status: 302, headers: { location: env.TENANT_ROUTER_ORIGIN + '/auth' },
}));
assert.equal(originRedirect.headers.get('location'), 'https://alpha-realty.example/auth'); cases++;
for (const host of ['realone.com.br', 'origin.realone.com.br', 'sites.realone.com.br', 'www.realone.com.br', 'a.cliente-teste.realone.com.br', 'preview.lovable.app', 'router.workers.dev', '127.0.0.1']) {
  assert.equal((await routeTenantRequest(new Request(`https://${host}/`), env, () => { throw Error('must not fetch'); })).status, 404); cases++;
}
// A customer ready address under the platform zone is routed like any tenant hostname.
assert.deepEqual(await (await routeTenantRequest(new Request('https://cliente-teste.realone.com.br/imoveis'), env, upstream)).json(), { hostname: 'cliente-teste.realone.com.br', path: '/imoveis', query: '' }); cases++;
assert.equal((await routeTenantRequest(new Request('https://alpha-realty.example'), { ...env, TENANT_ROUTER_SECRET: '' }, upstream)).status, 503); cases++;
assert.equal((await routeTenantRequest(new Request('http://alpha-realty.example/imoveis?q=1'), env, upstream)).headers.get('location'), 'https://alpha-realty.example/imoveis?q=1'); cases++;
// Actual module-worker entry receives a context as its third argument, not a fetch function.
const previousFetch = globalThis.fetch;
globalThis.fetch = upstream;
try { assert.equal((await worker.fetch(new Request('https://alpha-realty.example/'), env, {})).status, 200); cases++; }
finally { globalThis.fetch = previousFetch; }
console.log(`PASS ${cases} tenant-router assertions: three hosts, signed ingress, tampering, body, redirects, no SSRF/cache leakage.`);