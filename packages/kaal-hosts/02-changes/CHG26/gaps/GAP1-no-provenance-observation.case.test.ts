/*---
id: TC94
guid: a4d6c748-209f-494d-840c-b9d0e36e1502
verifies: [1f2f4464-092e-41a6-a348-d2a25261cb25]
---*/
// Change Case of CHG26: tests the delta only. It runs and reads no other Case. It RUNS observeProvenance against a loopback registry that serves the real attestations of sigstore@2.3.1 (fixtures/), so it is RED until the function exists.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as hosts from '../../../13-source/index.ts';
import { fakeRegistry } from '../../../11-requirements/fixtures-npmjs/fake-registry.ts';

const document = readFileSync(new URL('fixtures/sigstore-2.3.1-attestations.json', import.meta.url), 'utf8');
const hex = 'f06fbf5c353cc0db093904b9cac0d53b412d83dff6b80e6047d9786708a38e5c3105cad4e913dfc22dbe8c999b3fe029d47969fe75406843b8163db6fd22f681';
const sri = (h: string) => `sha512-${Buffer.from(h, 'hex').toString('base64')}`;
const serve = async () => {
  const options: any = { packages: {}, raw: {} };
  const fake = await fakeRegistry(options);
  const path = '/-/npm/v1/attestations/sigstore@2.3.1';
  options.raw[path] = document;
  options.packages.sigstore = { versions: {
    '2.3.1': { bytes: Buffer.from('x'), attestations: { url: `${fake.origin}${path}`, provenance: { predicateType: 'https://slsa.dev/provenance/v1' } } },
    '1.0.0': { bytes: Buffer.from('y') },
  } };
  return fake;
};
const observe = (hosts as any).observeProvenance;

test('TC94 verifies GAP1: the subject digest, the binding and the publisher are reported exactly as the statements state them', async () => {
  const fake = await serve();
  try {
    const r = await observe({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity: sri(hex) });
    assert.equal(r.outcome, 'UNKNOWN', 'no verifier is given here, so authenticity is not established (GAP2); the observed facts are still reported');
    const slsa = r.detail.provenance.attestations.find((a: any) => a.predicateType === 'https://slsa.dev/provenance/v1');
    assert.equal(slsa.bound, true);
    assert.deepEqual(slsa.publisher, { repository: 'https://github.com/sigstore/sigstore-js', path: '.github/workflows/release.yml', ref: 'refs/heads/main', builder: 'https://github.com/actions/runner/github-hosted' });
    assert.ok(slsa.subjects.some((s: any) => s.digest.sha512 === hex));
    const other = await observe({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity: sri('00'.repeat(64)) });
    assert.equal(other.detail.provenance.attestations.every((a: any) => a.bound === false), true, 'another artifact digest is not bound');
  } finally { await fake.close(); }
});

test('TC94 verifies GAP1: a version with no attestations is PASS with provenance null, and an unreadable document is UNKNOWN', async () => {
  const fake = await serve();
  try {
    const none = await observe({ registry: fake.origin, name: 'sigstore', version: '1.0.0', integrity: sri(hex) });
    assert.deepEqual([none.outcome, none.detail.provenance], ['PASS', null]);
  } finally { await fake.close(); }
  const options: any = { packages: {}, raw: {} };
  const broken = await fakeRegistry(options);
  try {
    options.raw['/-/npm/v1/attestations/sigstore@2.3.1'] = 'not json';
    options.packages.sigstore = { versions: { '2.3.1': { bytes: Buffer.from('x'), attestations: { url: `${broken.origin}/-/npm/v1/attestations/sigstore@2.3.1`, provenance: { predicateType: 'x' } } } } };
    assert.equal((await observe({ registry: broken.origin, name: 'sigstore', version: '2.3.1', integrity: sri(hex) })).outcome, 'UNKNOWN');
  } finally { await broken.close(); }
});
