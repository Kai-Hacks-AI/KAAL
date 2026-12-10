/*---
id: TC95
guid: 909e368d-f46b-4a51-bd8f-335a61c411d3
verifies: [1dbfdd6c-9f9f-4ba5-bd6f-2dc265df7bcc]
---*/
// Change Case of CHG26: tests the delta only. It runs and reads no other Case. It RUNS observeProvenance with a stand-in verifier, to test the property (the verifier is applied to the bundle HOSTS consumed, and the result is built from what it returns), not Sigstore. RED until the function exists.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as hosts from '../../../13-source/index.ts';
import { fakeRegistry } from '../../../11-requirements/fixtures-npmjs/fake-registry.ts';

const document = readFileSync(new URL('fixtures/sigstore-2.3.1-attestations.json', import.meta.url), 'utf8');
const hex = 'f06fbf5c353cc0db093904b9cac0d53b412d83dff6b80e6047d9786708a38e5c3105cad4e913dfc22dbe8c999b3fe029d47969fe75406843b8163db6fd22f681';
const integrity = `sha512-${Buffer.from(hex, 'hex').toString('base64')}`;
const observe = (hosts as any).observeProvenance;
const statementOf = (bundle: any) => JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
const run = async (verifier: unknown, raw = document) => {
  const options: any = { packages: {}, raw: {} };
  const fake = await fakeRegistry(options);
  const path = '/-/npm/v1/attestations/sigstore@2.3.1';
  options.raw[path] = raw;
  options.packages.sigstore = { versions: { '2.3.1': { bytes: Buffer.from('x'), attestations: { url: `${fake.origin}${path}`, provenance: { predicateType: 'https://slsa.dev/provenance/v1' } } } } };
  try { return await observe({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity, verifier }); } finally { await fake.close(); }
};

test('TC95 verifies GAP2: the verifier receives the bundles HOSTS consumed, and the result is built from the statement it returns', async () => {
  const seen: unknown[] = [];
  const r = await run(async (bundle: unknown) => { seen.push(bundle); return { verified: true, statement: statementOf(bundle) }; });
  const consumed = JSON.parse(document).attestations.map((a: any) => a.bundle);
  assert.deepEqual(seen, consumed, 'exactly the bundles of the document HOSTS read, none retrieved again');
  const slsa = r.detail.provenance.attestations.find((a: any) => a.predicateType === 'https://slsa.dev/provenance/v1');
  assert.deepEqual([slsa.authentic, slsa.unverified === true], [true, false]);
});

test('TC95 verifies GAP2: a rejected bundle, or a verified statement that differs from the bundle\'s own, is not authentic and its publisher is unverified', async () => {
  const rejected = await run(async () => ({ verified: false }));
  assert.ok(rejected.detail.provenance.attestations.every((a: any) => a.authentic === false && (a.publisher === undefined || a.publisher === null || a.unverified === true)));
  const swapped = await run(async (bundle: unknown) => { const s = statementOf(bundle); s.subject[0].digest.sha512 = '00'.repeat(64); return { verified: true, statement: s }; });
  assert.ok(swapped.detail.provenance.attestations.every((a: any) => a.authentic === false), 'a verified statement that is not the consumed one proves nothing about it');
});

test('TC95 verifies GAP2: a verifier that cannot run gives authentic null and UNKNOWN, never true', async () => {
  const r = await run(async () => { throw new Error('no trusted root'); });
  assert.equal(r.outcome, 'UNKNOWN');
  assert.ok(r.detail.provenance.attestations.every((a: any) => a.authentic === null));
});

test('TC95 verifies GAP2: with no verifier given, authentic is null and the result is UNKNOWN, never PASS', async () => {
  const r = await run(undefined);
  assert.equal(r.outcome, 'UNKNOWN');
  assert.ok(r.detail.provenance.attestations.every((a: any) => a.authentic === null));
});
