/*---
id: TC94
guid: f8f1816a-4436-438f-8843-4afb76d76bf8
verifies: [d512ab1c-3a6c-4324-95bf-8d3f64b48cde]
---*/
// CHG37 GAP2: the HOSTS that PACKAGES installs is the updated implementation, and through it the provenance source is observable: the
// commit and address a provenance statement names (HOSTS CHG28). The observation is HOSTS' own. It is imported through PACKAGES'
// installed dependencies, as Ship, Confirm and the publishing workflow reach it. It runs on HOSTS' fake registry with HOSTS' recorded
// sigstore@2.3.1 attestations. PACKAGES adds no provenance verification: authenticity stays the caller's verifier (CHG30 amendment 2), so
// with none given it is not established.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
const repo = fileURLToPath(new URL('../../../../../', import.meta.url));
const SLSA = 'https://slsa.dev/provenance/v1';
const fixture = join(repo, 'packages/kaal-hosts/11-requirements/fixtures-provenance/sigstore-2.3.1-attestations.json');
const fakeRegistry = async (options: any) => (await import(pathToFileURL(join(repo, 'packages/kaal-hosts/11-requirements/fixtures-npmjs/fake-registry.ts')).href)).fakeRegistry(options);

// HOSTS as PACKAGES installs it, resolved from PACKAGES itself.
const installed = () => createRequire(join(packageRoot, 'package.json')).resolve('@kaihacksai/kaal-hosts');
const hosts = async () => import(pathToFileURL(installed()).href);

// What the recorded SLSA statement names: the tarball digest it is about, and the commit and address it was built from.
const slsa = () => {
  const document = readFileSync(fixture, 'utf8');
  const bundle = JSON.parse(document).attestations.find((a: any) => a.predicateType === SLSA).bundle;
  const statement = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
  const built = statement.predicate.buildDefinition.resolvedDependencies[0];
  return { document, integrity: `sha512-${Buffer.from(statement.subject[0].digest.sha512, 'hex').toString('base64')}`, commit: built.digest.gitCommit, uri: built.uri };
};

test('GAP2: PACKAGES installs HOSTS from its bundle, the declared version', async () => {
  const where = installed();
  assert.ok(where.startsWith(join(packageRoot, 'node_modules')), `HOSTS resolves from PACKAGES' own installed dependencies (${where})`);
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'node_modules/@kaihacksai/kaal-hosts/package.json'), 'utf8'));
  assert.equal(manifest.version, '0.0.1-rc.2');
});

test('GAP2: through PACKAGES\' installed HOSTS, observeProvenance states the source the SLSA provenance names', async () => {
  const expected = slsa();
  const options: any = { packages: {}, raw: {} };
  const fake = await fakeRegistry(options);
  const path = '/-/npm/v1/attestations/sigstore@2.3.1';
  options.raw[path] = expected.document;
  options.packages.sigstore = { versions: { '2.3.1': { bytes: Buffer.from('x'), attestations: { url: `${fake.origin}${path}`, provenance: { predicateType: SLSA } } } } };
  let done: any;
  try { done = await (await hosts()).observeProvenance({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity: expected.integrity }); } finally { await fake.close(); }
  const provenance = done.detail?.provenance?.attestations?.find((a: any) => a.predicateType === SLSA);
  assert.ok(provenance, `HOSTS observes the SLSA attestation: ${JSON.stringify(done)}`);
  assert.equal(provenance.bound, true, 'the provenance is bound to the artifact asked about');
  assert.deepEqual({ uri: provenance.source?.uri, commit: provenance.source?.commit }, { uri: expected.uri, commit: expected.commit }, 'the source the provenance names is now observable');
  assert.equal(provenance.authentic, null, 'with no verifier given, authenticity is not established: PACKAGES verifies nothing itself');
});

test('GAP2: PACKAGES reaches provenance only through HOSTS and holds no provenance verification of its own', () => {
  const scripts = join(packageRoot, '13-source/skills/kaal-packages/scripts');
  assert.match(readFileSync(join(scripts, 'ship.ts'), 'utf8'), /import \{[^}]*\bobserveProvenance\b[^}]*\} from '@kaihacksai\/kaal-hosts'/);
  for (const name of readdirSync(scripts).filter((n) => /\.(ts|mjs|js)$/.test(n))) {
    const text = readFileSync(join(scripts, name), 'utf8');
    assert.doesNotMatch(text, /@sigstore|tuf-js|@tufjs|dsseEnvelope|gitCommit|createVerify|verifySignature/, `${name} holds no provenance parsing or verification`);
  }
  const own = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  for (const name of Object.keys({ ...own.dependencies, ...own.devDependencies })) assert.doesNotMatch(name, /sigstore|tuf/, `${name} is not a verification dependency`);
});
