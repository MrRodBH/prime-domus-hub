import { build } from 'esbuild';
// Package only the standalone reverse proxy, never the Lovable application.
await build({
  entryPoints: ['workers/tenant-router/index.ts'],
  outfile: 'workers/tenant-router/worker.mjs',
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: 'es2022',
  legalComments: 'none',
});