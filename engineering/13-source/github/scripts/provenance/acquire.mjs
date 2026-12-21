// engineering/CHG43 GAP2: acquire the trust material, at refresh time only. Never run by a workflow and never imported by the verifier.
//   first acquisition: node acquire.mjs --bootstrap <root.json> --bootstrap-source "<where the reviewer can check it>" [--out <trustDir>]
//   refresh:           node acquire.mjs --previous <approved trustDir> [--out <trustDir>]
// It needs the acquisition tool installed (npm ci --ignore-scripts --prefix acquisition-tool). It reads the Sigstore TUF repository from the
// bootstrap root on. A refresh starts from the final root of the approved snapshot and keeps its timestamp and snapshot, so the new ones cannot
// roll back. It records every metadata file it used under <trustDir>/acquisition/, writes the two pinned files TUF signs (trusted_root.json and
// registry.npmjs.org/keys.json) and the manifest, and runs the offline check (tuf-js, at the acquisition time). Material the check does not PASS
// is not kept. The result is reviewed in a Change and delivered by a WIRE.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAcquisition } from './trust-check.mjs';

const REPO = 'https://tuf-repo-cdn.sigstore.dev';
const NPM_ROLE = 'registry.npmjs.org';
const DAY = 86_400_000;
const { sha256 } = await import(new URL('./acquisition-tool/node_modules/@kaihacksai/kaal-foundation/lib/sha256.mjs', import.meta.url).href);
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const previousDir = arg('--previous');
let bootstrapFile = arg('--bootstrap'), bootstrapSource = arg('--bootstrap-source');
let previous;
if (previousDir) {
  const rec = JSON.parse(readFileSync(`${previousDir}/acquisition/acquisition.json`, 'utf8'));
  const prior = JSON.parse(readFileSync(`${previousDir}/manifest.json`, 'utf8'));
  const last = rec.roots[rec.roots.length - 1];
  bootstrapFile ??= `${previousDir}/acquisition/${last}.root.json`;
  bootstrapSource ??= `the final root (v${last}) of the approved trust material ${prior.version}`;
  previous = { version: prior.version, timestamp: readFileSync(`${previousDir}/acquisition/timestamp.json`), snapshot: readFileSync(`${previousDir}/acquisition/${rec.snapshot}.snapshot.json`) };
}
if (!bootstrapFile || !bootstrapSource) { console.error('usage: acquire.mjs --bootstrap <root.json> --bootstrap-source <text> | --previous <trustDir>  [--out dir] [--version v]'); process.exit(2); }
const out = arg('--out') ?? fileURLToPath(new URL('./trust', import.meta.url));
if (previousDir && resolve(out) === resolve(previousDir)) { console.error('write the refresh to another folder than the approved material'); process.exit(2); }
const get = async (path) => { const r = await fetch(`${REPO}/${path}`); if (r.status === 404) return undefined; if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`); return Buffer.from(await r.arrayBuffer()); };

const acquiredAt = new Date().toISOString();
rmSync(out, { recursive: true, force: true }); mkdirSync(`${out}/acquisition${previous ? '/previous' : ''}`, { recursive: true });
const files = {};
const keep = (name, bytes) => { writeFileSync(`${out}/${name}`, bytes); files[name] = bytes; };
const parsed = (b) => JSON.parse(b.toString('utf8'));

const bootstrap = readFileSync(bootstrapFile);
let version = parsed(bootstrap).signed.version;
const roots = [version];
keep(`acquisition/${version}.root.json`, bootstrap);
for (;;) { const next = await get(`${version + 1}.root.json`); if (!next) break; version += 1; roots.push(version); keep(`acquisition/${version}.root.json`, next); }
const timestamp = await get('timestamp.json'); keep('acquisition/timestamp.json', timestamp);
const snapshotVersion = parsed(timestamp).signed.meta['snapshot.json'].version;
const snapshot = await get(`${snapshotVersion}.snapshot.json`); keep(`acquisition/${snapshotVersion}.snapshot.json`, snapshot);
const meta = parsed(snapshot).signed.meta;
const targetsVersion = meta['targets.json'].version, npmVersion = meta[`${NPM_ROLE}.json`].version;
const targets = await get(`${targetsVersion}.targets.json`); keep(`acquisition/${targetsVersion}.targets.json`, targets);
const npm = await get(`${npmVersion}.${NPM_ROLE}.json`); keep(`acquisition/${npmVersion}.${NPM_ROLE}.json`, npm);
const rootHash = parsed(targets).signed.targets['trusted_root.json'].hashes.sha256;
const keysHash = parsed(npm).signed.targets[`${NPM_ROLE}/keys.json`].hashes.sha256;
keep('trusted-root.json', await get(`targets/${rootHash}.trusted_root.json`));
keep('npm-keys.json', await get(`targets/${NPM_ROLE}/${keysHash}.keys.json`));
if (previous) { keep('acquisition/previous/timestamp.json', previous.timestamp); keep('acquisition/previous/snapshot.json', previous.snapshot); }

const record = { repository: REPO, acquiredAt, bootstrap: { source: bootstrapSource, version: roots[0], sha256: sha256(bootstrap) }, roots, snapshot: snapshotVersion, targets: targetsVersion, npm: npmVersion,
  freshness: { timestamp: parsed(timestamp).signed.expires, snapshot: parsed(snapshot).signed.expires }, previous: previous ? { version: previous.version } : null };
keep('acquisition/acquisition.json', Buffer.from(`${JSON.stringify(record, null, 2)}\n`));
const authoritativeExpiries = [
  { source: `TUF root.json v${version}`, expires: parsed(files[`acquisition/${version}.root.json`]).signed.expires },
  { source: `TUF targets.json v${targetsVersion}`, expires: parsed(targets).signed.expires },
  { source: `TUF ${NPM_ROLE}.json v${npmVersion}`, expires: parsed(npm).signed.expires },
];
const expires = new Date(Math.min(Date.parse(acquiredAt) + 90 * DAY, ...authoritativeExpiries.map((a) => Date.parse(a.expires)))).toISOString();
const sources = { 'acquisition/acquisition.json': 'recorded by acquire.mjs', 'acquisition/previous/timestamp.json': `the approved trust material ${previous?.version}`, 'acquisition/previous/snapshot.json': `the approved trust material ${previous?.version}`,
  'trusted-root.json': `${REPO}/targets/${rootHash}.trusted_root.json`, 'npm-keys.json': `${REPO}/targets/${NPM_ROLE}/${keysHash}.keys.json` };
const manifest = { version: arg('--version') ?? `${acquiredAt.slice(0, 10)}.1`, retrieved: acquiredAt, expires, maxAgeDays: 90, refreshDueDays: 30, authoritativeExpiries,
  files: Object.entries(files).map(([name, bytes]) => ({ name, source: sources[name] ?? `${REPO} (TUF metadata)`, sha256: sha256(bytes) })) };
writeFileSync(`${out}/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);
// A refresh is checked against the approved material it starts from; a first acquisition has none.
const result = await checkAcquisition(out, { approved: previousDir ?? null });
console.log(JSON.stringify(result));
if (result.outcome !== 'PASS') { rmSync(out, { recursive: true, force: true }); process.exit(1); }
