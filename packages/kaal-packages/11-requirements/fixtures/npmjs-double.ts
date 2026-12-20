// Test doubles for the CHG28 Cases, which die with the Change: a loopback registry (the one HOSTS reads) and a fake npm program.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Serves the package document at GET /<name> and the tarball at GET /-/<file>. Any other method is logged and refused,
// so a Case can show that Confirm only reads. The state is a JSON file the Case may rewrite while the server runs.
const SERVER = `
import { createServer } from 'node:http';
import { appendFileSync, readFileSync } from 'node:fs';
const [state, log, tarball] = process.argv.slice(1);
const server = createServer((request, response) => {
  appendFileSync(log, request.method + ' ' + request.url + '\\n');
  if (request.method !== 'GET') return response.writeHead(405).end();
  const s = JSON.parse(readFileSync(state, 'utf8'));
  if (s.down) return response.writeHead(503).end();
  const base = 'http://127.0.0.1:' + server.address().port;
  if (request.url.startsWith('/attestations/')) {
    const v = s.versions.find(candidate => candidate.version === request.url.slice('/attestations/'.length));
    if (!v || !v.provenance) return response.writeHead(404).end();
    const q = v.provenance;
    const statement = { _type: 'https://in-toto.io/Statement/v1', subject: [{ name: s.name, digest: { sha512: Buffer.from(q.subject.slice('sha512-'.length), 'base64').toString('hex') } }], predicateType: 'https://slsa.dev/provenance/v1', predicate: { buildDefinition: { externalParameters: { workflow: { repository: q.publisher.repository, path: q.publisher.path, ref: q.publisher.ref } } }, runDetails: { builder: { id: q.publisher.builder } } } };
    return response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ attestations: [{ predicateType: 'https://slsa.dev/provenance/v1', bundle: { dsseEnvelope: { payload: Buffer.from(JSON.stringify(statement)).toString('base64') } } }] }));
  }
  if (request.url.startsWith('/-/')) return response.writeHead(200).end(readFileSync(tarball));
  if (s.absent) return response.writeHead(404).end();
  const versions = Object.fromEntries(s.versions.map(v => [v.version, { name: s.name, version: v.version, _npmUser: v.npmUser === undefined ? undefined : { ...v.npmUser, trustedPublisher: v.trustedPublisher, approver: v.approver }, dist: { integrity: v.integrity, shasum: v.shasum, tarball: base + '/-/' + v.version + '.tgz', ...(v.provenance && { attestations: { url: base + '/attestations/' + v.version, provenance: { predicateType: 'https://slsa.dev/provenance/v1' } } }) } }]));
  response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ name: s.name, 'dist-tags': s.distTags, versions }));
});
server.listen(0, '127.0.0.1', () => console.log(server.address().port));
`;

export type State = { name: string; absent?: boolean; down?: boolean; distTags: Record<string, string>; versions: { version: string; integrity: string; shasum?: string; npmUser?: { name: string }; trustedPublisher?: unknown; approver?: unknown; provenance?: { subject: string; publisher: { repository: string; path: string; ref: string; builder: string | null } } }[] };

export async function startRegistry(work: string, tarball: string, state: State) {
  const file = join(work, 'registry-state.json');
  const log = join(work, 'registry-requests.log');
  writeFileSync(file, JSON.stringify(state));
  writeFileSync(log, '');
  const child = spawn(process.execPath, ['--input-type=module', '-e', SERVER, file, log, tarball], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise<number>((resolve, reject) => {
    child.once('error', reject);
    child.stdout.once('data', data => resolve(Number(String(data).trim())));
  });
  return {
    url: `http://127.0.0.1:${port}`,
    requests: () => readFileSync(log, 'utf8').split('\n').filter(Boolean),
    serve: (next: State) => writeFileSync(file, JSON.stringify(next)),
    stop: () => child.kill(),
  };
}

// A fake npm: answers --version, and for `stage publish <file> --tag <tag>` records what it was asked and exits as told.
export function fakeNpm(work: string, { version = '11.15.0', exit = 0, stdout = exit === 0 ? 'staged with id 3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b' : '', stderr = '' } = {}) {
  const script = join(work, 'fake-npm.mjs');
  const log = join(work, 'fake-npm.log');
  writeFileSync(log, '');
  writeFileSync(script, `import { appendFileSync } from 'node:fs';
const args = process.argv.slice(2);
if (args[0] === '--version') { console.log(${JSON.stringify(version)}); process.exit(0); }
appendFileSync(${JSON.stringify(log)}, JSON.stringify(args) + '\\n');
console.log(${JSON.stringify(stdout)});
console.error(${JSON.stringify(stderr)});
process.exit(${exit});
`);
  return { npm: { program: process.execPath, args: [script] }, calls: () => readFileSync(log, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line) as string[]) };
}
