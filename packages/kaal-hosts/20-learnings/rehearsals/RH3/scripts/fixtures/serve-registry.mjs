// A tiny loopback registry for the `provenance` task: it serves the recorded, public packument facts and attestations of @kaihacksai/kaal-hosts@0.0.1-rc.1 (recorded 2026-12-13 from registry.npmjs.org). It makes no request of its own.
// Usage: node serve-registry.mjs <port>
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] ?? 4873);
const here = dirname(fileURLToPath(import.meta.url));
const attestations = readFileSync(join(here, 'rc1-attestations.json'), 'utf8');
const integrity = readFileSync(join(here, 'integrity.txt'), 'utf8').trim();
const origin = `http://127.0.0.1:${port}`;
const attestationPath = '/-/npm/v1/attestations/@kaihacksai%2fkaal-hosts@0.0.1-rc.1';
const packument = {
  name: '@kaihacksai/kaal-hosts',
  'dist-tags': { next: '0.0.1-rc.1' },
  time: { '0.0.1-rc.1': '2026-12-10T12:33:54.456Z' },
  versions: { '0.0.1-rc.1': { name: '@kaihacksai/kaal-hosts', version: '0.0.1-rc.1', dist: { integrity, tarball: `${origin}/tarball.tgz`, attestations: { url: `${origin}${attestationPath}`, provenance: { predicateType: 'https://slsa.dev/provenance/v1' } } } } },
};
createServer((req, res) => {
  const path = req.url ?? '/';
  if (path.toLowerCase() === attestationPath.toLowerCase()) { res.setHeader('content-type', 'application/json'); res.end(attestations); return; }
  if (/^\/@kaihacksai(%2f|\/)kaal-hosts$/i.test(path)) { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(packument)); return; }
  res.statusCode = 404; res.end('{}');
}).listen(port, '127.0.0.1', () => console.log(`registry on ${origin}`));
