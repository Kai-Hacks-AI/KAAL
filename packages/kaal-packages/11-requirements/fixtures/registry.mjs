import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// A disposable registry for the Cases of a registry-shaped destination. It runs as its own process because the commands
// under test are run synchronously. It serves one package document at GET /<name>, answers anything else with 405, and
// appends the method of every request it receives to a log, so a Case can show that Confirm only reads.
const SERVER = `
import { createServer } from 'node:http';
import { appendFileSync, readFileSync } from 'node:fs';
const [document, log] = process.argv.slice(1);
const server = createServer((request, response) => {
  appendFileSync(log, request.method + '\\n');
  if (request.method !== 'GET') return response.writeHead(405).end();
  const body = readFileSync(document, 'utf8');
  if (body === 'unavailable') return response.writeHead(503).end();
  response.writeHead(200, { 'content-type': 'application/json' }).end(body);
});
server.listen(0, '127.0.0.1', () => console.log(server.address().port));
`;

export async function startRegistry(work, packument) {
  const document = join(work, 'registry-document.json');
  const log = join(work, 'registry-requests.log');
  writeFileSync(document, typeof packument === 'string' ? packument : JSON.stringify(packument));
  writeFileSync(log, '');
  const child = spawn(process.execPath, ['--input-type=module', '-e', SERVER, document, log], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.stdout.once('data', data => resolve(Number(String(data).trim())));
  });
  return {
    url: `http://127.0.0.1:${port}`,
    methods: () => readFileSync(log, 'utf8').split('\n').filter(Boolean),
    serve: next => writeFileSync(document, typeof next === 'string' ? next : JSON.stringify(next)),
    stop: () => child.kill(),
  };
}

// The package document a registry serves for a published version, in the shape npm registries use.
export function packumentOf(receipt, { distTag = 'next', version = receipt.version, integrity = receipt.tarballIntegrity, tags } = {}) {
  return {
    name: receipt.name,
    'dist-tags': tags ?? { [distTag]: version },
    versions: { [version]: { name: receipt.name, version, dist: { integrity, tarball: `https://registry.invalid/${receipt.name}/-/${version}.tgz` } } },
  };
}
