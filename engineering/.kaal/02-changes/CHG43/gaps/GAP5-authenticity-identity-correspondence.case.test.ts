/*---
id: TC779
guid: 0536e8fc-5b8a-4c0d-b7e8-7e4c51e7854d
verifies: [4e9e0241-18db-4358-9a35-5d8d88dd4966]
---*/
// Change Test Case of CHG43 (amendment 1): it dies with the Change. Three questions stay apart: the verifier answers only whether an attestation is
// authentic; HOSTS' `bound` answers whether it is about this artifact; CHG62's relation answers whether it names the recorded dispatch commit.
// The second consumer runs for real: HOSTS' own observeProvenance (packages/kaal-hosts/13-source, with HOSTS' fake registry serving npm's
// recorded pair for sigstore@2.3.1) applies Engineering's verifier, and the real `# tag-confirm-begin` block of the workflow source judges what
// HOSTS returned. Decision D3: a relation PASS needs both of npm's attestations, each authentic and bound to the exact artifact.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { PUBLISH, SLSA, at, insideWindow, load, manifestOf, recordedCommit, recordedDocument, recordedIntegrity, statementOf, verifierSource, withStatement, workflowSource } from './provenance.fixture.ts';

const hosts = async () => import(pathToFileURL(at('packages/kaal-hosts/13-source/index.ts')).href);
const fakeRegistry = async (options: any) => (await import(pathToFileURL(at('packages/kaal-hosts/11-requirements/fixtures-npmjs/fake-registry.ts')).href)).fakeRegistry(options);

// HOSTS observes sigstore@2.3.1 on a fake registry that serves the recorded attestation document, with the verifier given.
async function observe(verifier: unknown, integrity = recordedIntegrity, document = recordedDocument) {
  const options: any = { packages: {}, raw: {} };
  const fake = await fakeRegistry(options);
  const path = '/-/npm/v1/attestations/sigstore@2.3.1';
  options.raw[path] = document;
  options.packages.sigstore = { versions: { '2.3.1': { bytes: Buffer.from('x'), attestations: { url: `${fake.origin}${path}`, provenance: { predicateType: SLSA } } } } };
  try { return await (await hosts()).observeProvenance({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity, verifier }); } finally { await fake.close(); }
}
const engineering = async (now = insideWindow(manifestOf())) => (await load()).createProvenanceVerifier({ now: () => now });

const cut = (begin: string, end: string) => {
  const w = readFileSync(workflowSource, 'utf8'); const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const outputs = (file: string) => { try { return Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])); } catch { return {}; } };
function relation(observation: unknown, dispatched = recordedCommit) {
  const dir = mkdtempSync(join(tmpdir(), 'chg43-rel-'));
  const file = join(dir, 'provenance.json'); writeFileSync(file, JSON.stringify(observation));
  const r = spawnSync('bash', ['-e', '-c', cut('# tag-confirm-begin', '# tag-confirm-end')], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', MODE: 'confirm', PACKAGE: 'packages/kaal-x', GITHUB_STEP_SUMMARY: join(dir, 's.md'), GITHUB_OUTPUT: join(dir, 'out.txt'), AUTHORIZED_SOURCE: 'a'.repeat(40), DISPATCHED_REVISION: dispatched, PROVENANCE_OBSERVATION: file, HOME: dir } });
  const o = outputs(join(dir, 'out.txt'));
  return { status: r.status, verdict: o.verdict, reason: o.reason ?? '', text: r.stderr + r.stdout };
}
const kinds = (r: any) => Object.fromEntries(r.detail.provenance.attestations.map((a: any) => [a.predicateType, a]));

test('GAP5: npm\'s real pair, authentic by Engineering\'s verifier and bound by HOSTS, naming the recorded commit, is a relation PASS', async () => {
  const r = await observe(await engineering());
  assert.equal(r.outcome, 'PASS', JSON.stringify(r.diagnostics));
  const k = kinds(r);
  for (const kind of [SLSA, PUBLISH]) assert.deepEqual([k[kind].authentic, k[kind].bound], [true, true], kind);
  assert.equal(k[SLSA].source.commit, recordedCommit);
  const v = relation(r);
  assert.equal(v.verdict, 'PASS', v.text); assert.equal(v.status, 0);
});

test('GAP5: the same authentic pair asked about another artifact stays authentic, is not bound, and the relation is FAIL (identity, not authenticity)', async () => {
  const r = await observe(await engineering(), `sha512-${Buffer.alloc(64, 7).toString('base64')}`);
  const k = kinds(r);
  for (const kind of [SLSA, PUBLISH]) assert.deepEqual([k[kind].authentic, k[kind].bound], [true, false], kind);
  assert.equal(relation(r).verdict, 'FAIL');
});

test('GAP5: the same authentic, bound pair against another dispatch commit is a relation FAIL (correspondence, not authenticity)', async () => {
  const r = await observe(await engineering());
  assert.equal(r.outcome, 'PASS');
  const v = relation(r, 'e'.repeat(40));
  assert.equal(v.verdict, 'FAIL'); assert.match(v.reason, new RegExp(recordedCommit));
});

test('GAP5: a verifier that cannot judge (expired material) leaves authenticity unestablished: HOSTS UNKNOWN, relation UNKNOWN', async () => {
  const r = await observe(await engineering(new Date('2999-01-01T00:00:00Z')));
  assert.equal(r.outcome, 'UNKNOWN');
  assert.ok(r.detail.provenance.attestations.every((a: any) => a.authentic === null));
  assert.equal(relation(r).verdict, 'UNKNOWN');
});

test('GAP5: an attestation the verifier rejects is FAIL in HOSTS and in the relation', async () => {
  const doc = JSON.parse(recordedDocument);
  const slsa = doc.attestations.find((a: any) => a.predicateType === SLSA);
  slsa.bundle = withStatement(slsa.bundle, { ...statementOf(slsa.bundle), predicate: { ...statementOf(slsa.bundle).predicate, extra: 1 } });
  const r = await observe(await engineering(), recordedIntegrity, JSON.stringify(doc));
  assert.equal(r.outcome, 'FAIL');
  assert.equal(relation(r).verdict, 'FAIL');
});

// D3, on observations in the shape HOSTS returns (as CHG62 TC774 records them).
const D = recordedCommit;
const slsaA = (over: Record<string, unknown> = {}) => ({ predicateType: SLSA, subjects: [], bound: true, publisher: null, source: { uri: 'git+https://github.com/Kai-Hacks-AI/KAAL@refs/heads/main', commit: D, invocation: 'run' }, authentic: true, unverified: false, ...over });
const publishA = (over: Record<string, unknown> = {}) => ({ predicateType: PUBLISH, subjects: [], bound: true, publisher: null, source: null, authentic: true, unverified: false, ...over });
const observed = (attestations: unknown[]) => ({ outcome: 'PASS', diagnostics: [], detail: { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', provenance: { url: 'https://registry.npmjs.org/-/npm/v1/attestations/x', attestations } } });
for (const [why, attestations, missing] of [
  ['the SLSA provenance alone', [slsaA()], PUBLISH],
  ['the publish attestation alone', [publishA()], SLSA],
  ['two SLSA provenances and no publish attestation', [slsaA(), slsaA()], PUBLISH],
] as const) {
  test(`GAP5 (D3): ${why}, authentic and bound, is UNKNOWN naming the missing attestation, never PASS`, () => {
    const v = relation(observed([...attestations]));
    assert.equal(v.verdict, 'UNKNOWN', v.text); assert.ok(v.reason.includes(missing), v.reason);
  });
}
test('GAP5 (D3): a contradiction is still FAIL when an attestation is missing (the missing evidence hides no contradiction)', () => {
  assert.equal(relation(observed([slsaA({ bound: false })])).verdict, 'FAIL');
  assert.equal(relation(observed([slsaA({ source: { uri: null, commit: 'e'.repeat(40), invocation: null } })])).verdict, 'FAIL');
});
test('GAP5 (D3): both attestations, authentic and bound, naming the recorded commit, are PASS', () => {
  assert.equal(relation(observed([publishA(), slsaA()])).verdict, 'PASS');
});

test('GAP5: the verifier reads no subject, digest, source or commit: it answers authenticity only', () => {
  const source = readFileSync(join(verifierSource, 'verifier.mjs'), 'utf8');
  for (const word of ['sha512', 'gitCommit', 'resolvedDependencies', 'integrity', 'externalParameters', 'buildDefinition']) assert.ok(!source.includes(word), `the verifier does not read ${word}`);
  assert.doesNotMatch(source, /statement\??\.(subject|predicate\b)/, 'the verifier reads only the kind of the statement it returns');
});
