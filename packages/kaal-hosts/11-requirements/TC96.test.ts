/*---
id: TC96
guid: 6568b24a-0d12-4241-959e-f2ed33aedc45
verifies: [fbe9afe3-9506-43d2-b89c-9768558a4ca8]
hosts:
  abstraction: npmjs
target: [fake]
---*/
// REQ22, through the public library only: the provenance a published version states, bound to the artifact and judged by a REAL verifier the caller injects (built from the Sigstore libraries with a pinned trusted root, offline). The registry is the run's loopback fake serving the recorded attestations of sigstore@2.3.1.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { observeProvenance } from '@kaihacksai/kaal-hosts';
import { registry, unknownBecause } from './fixtures-npmjs/target.ts';
import { sigstoreVerifier } from './fixtures-provenance/sigstore-verifier.ts';

const skip = unknownBecause(['fake'], process.env.HOSTS_TARGET_NPMJS);
const text = readFileSync(new URL('fixtures-provenance/sigstore-2.3.1-attestations.json', import.meta.url), 'utf8');
const hex = 'f06fbf5c353cc0db093904b9cac0d53b412d83dff6b80e6047d9786708a38e5c3105cad4e913dfc22dbe8c999b3fe029d47969fe75406843b8163db6fd22f681';
const sri = (h: string) => `sha512-${Buffer.from(h, 'hex').toString('base64')}`;
const PATH = '/-/npm/v1/attestations/sigstore@2.3.1';
const SLSA = 'https://slsa.dev/provenance/v1';

async function observe(document: string, options: Record<string, unknown> = {}, stated = true) {
  const o: any = { packages: {}, raw: {} };
  const fake = await registry(process.env.HOSTS_TARGET_NPMJS, o);
  o.raw[PATH] = document;
  o.packages.sigstore = { versions: { '2.3.1': { bytes: Buffer.from('x'), ...(stated ? { attestations: { url: `${fake.origin}${PATH}`, provenance: { predicateType: SLSA } } } : {}) } } };
  try { return await observeProvenance({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity: sri(hex), ...options } as any); } finally { await fake.close(); }
}
const attestation = (r: any, type: string) => r.detail.provenance.attestations.find((a: any) => a.predicateType === type);
const alter = () => {
  const doc = JSON.parse(text);
  const bundle = doc.attestations.find((a: any) => a.predicateType === SLSA).bundle;
  const statement = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
  statement.subject[0].digest.sha512 = '00'.repeat(64);
  bundle.dsseEnvelope.payload = Buffer.from(JSON.stringify(statement)).toString('base64');
  return JSON.stringify(doc);
};

test('REQ22: a real verifier accepts the recorded bundles; the publisher is stated, bound and authentic', { skip }, async () => {
  const r = await observe(text, { verifier: sigstoreVerifier() });
  assert.equal(r.outcome, 'PASS');
  const slsa = attestation(r, SLSA);
  assert.deepEqual([slsa.authentic, slsa.unverified, slsa.bound], [true, false, true]);
  assert.deepEqual(slsa.publisher, { repository: 'https://github.com/sigstore/sigstore-js', path: '.github/workflows/release.yml', ref: 'refs/heads/main', builder: 'https://github.com/actions/runner/github-hosted' });
  assert.equal(r.detail.provenance.attestations.every((a: any) => a.authentic === true), true);
  assert.deepEqual(slsa.source, { uri: 'git+https://github.com/sigstore/sigstore-js@refs/heads/main', commit: '46e7056ff9912ebfee5298d94024895a9fea76c0', invocation: 'https://github.com/sigstore/sigstore-js/actions/runs/9116405766/attempts/1' }, 'the source is stated exactly, and from the verified statement');
  assert.equal(r.detail.provenance.attestations.find((a: any) => a.predicateType !== SLSA).source, null, 'a statement that names no source gives null, never an invented one');
});

test('REQ22: a commit or run that is not a string is reported as null, never converted or compared', { skip }, async () => {
  const doc = JSON.parse(text);
  const bundle = doc.attestations.find((a: any) => a.predicateType === SLSA).bundle;
  const statement = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
  statement.predicate.buildDefinition.resolvedDependencies[0].digest.gitCommit = 12345;
  statement.predicate.runDetails.metadata.invocationId = { not: 'a string' };
  bundle.dsseEnvelope.payload = Buffer.from(JSON.stringify(statement)).toString('base64');
  const r = await observe(JSON.stringify(doc));
  assert.deepEqual(attestation(r, SLSA).source, { uri: 'git+https://github.com/sigstore/sigstore-js@refs/heads/main', commit: null, invocation: null });
  assert.equal(attestation(r, SLSA).unverified, true, 'with no verifier everything stated is unverified');
});

test('REQ22: a bundle whose signed payload was altered is not authentic (FAIL), and its publisher is unverified', { skip }, async () => {
  const r = await observe(alter(), { verifier: sigstoreVerifier() });
  assert.equal(r.outcome, 'FAIL');
  const slsa = attestation(r, SLSA);
  assert.deepEqual([slsa.authentic, slsa.unverified], [false, true]);
  assert.equal(attestation(r, SLSA).bound, false, 'the altered subject digest no longer names the artifact');
});

test('REQ22: a verifier that cannot run, or no verifier, leaves authenticity unknown (UNKNOWN, never PASS)', { skip }, async () => {
  for (const verifier of [sigstoreVerifier({ withheldRoot: true }), undefined]) {
    const r = await observe(text, { verifier });
    assert.equal(r.outcome, 'UNKNOWN');
    assert.equal(r.detail.provenance.attestations.every((a: any) => a.authentic === null && a.unverified === true), true);
    assert.equal(attestation(r, SLSA).publisher.repository, 'https://github.com/sigstore/sigstore-js', 'the stated publisher is still reported, as unverified');
  }
});

test('REQ22: another artifact digest is not bound, even when the attestation is authentic', { skip }, async () => {
  const r = await observe(text, { verifier: sigstoreVerifier(), integrity: sri('00'.repeat(64)) });
  assert.equal(r.outcome, 'PASS');
  assert.equal(r.detail.provenance.attestations.every((a: any) => a.authentic === true && a.bound === false), true);
});

test('REQ22: no attestations is PASS with provenance null; an unreadable document is UNKNOWN; a malformed digest is refused', { skip }, async () => {
  const none = await observe(text, {}, false);
  assert.deepEqual([none.outcome, none.detail.provenance], ['PASS', null]);
  assert.equal((await observe('not json')).outcome, 'UNKNOWN');
  assert.equal((await observe(JSON.stringify({ attestations: [] }))).outcome, 'UNKNOWN');
  for (const integrity of ['sha1-abc', 'sha512-abc', `sha512-${Buffer.alloc(63).toString('base64')}`, `sha512-${Buffer.alloc(65).toString('base64')}`, '']) {
    await assert.rejects(() => observe(text, { integrity }), (e: any) => e.code === 'USAGE', `${integrity} is not a SHA-512 digest`);
  }
});

test('REQ22: an unreadable attestation is missing evidence and never hides an established rejection, in either order', { skip }, async () => {
  const bad = { predicateType: 'https://example.invalid/unreadable', bundle: { dsseEnvelope: { payload: 'not base64 json' } } };
  const altered = JSON.parse(alter());
  for (const attestations of [[bad, ...altered.attestations], [...altered.attestations, bad]]) {
    const r = await observe(JSON.stringify({ attestations }), { verifier: sigstoreVerifier() });
    assert.equal(r.outcome, 'FAIL', 'the verifier rejected one attestation; another unreadable one does not turn that into UNKNOWN');
    assert.equal(r.diagnostics.some((d: any) => d.code === 'attestation-unreadable'), true);
    assert.equal(r.detail.provenance.attestations.length, 3);
  }
  const alone = await observe(JSON.stringify({ attestations: [bad, ...JSON.parse(text).attestations] }), { verifier: sigstoreVerifier() });
  assert.equal(alone.outcome, 'UNKNOWN', 'nothing was rejected, and one attestation could not be read');
  assert.equal(alone.detail.provenance.attestations.filter((a: any) => a.authentic === true).length, 2, 'what was established stays established');
});
