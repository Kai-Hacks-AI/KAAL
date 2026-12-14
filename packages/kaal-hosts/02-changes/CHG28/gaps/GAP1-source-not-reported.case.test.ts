/*---
id: TC99
guid: 129321b2-3850-468f-83b2-dc4e111ffdf9
verifies: [1f78ae1d-6df7-479d-802a-0abf447a7698]
---*/
// Change Test Case of CHG28: tests the delta only. It runs and reads no other Test Case. It RUNS observeProvenance against a loopback registry serving the recorded attestations of sigstore@2.3.1, so it is RED until `source` is reported.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as hosts from '../../../13-source/index.ts';
import { fakeRegistry } from '../../../11-requirements/fixtures-npmjs/fake-registry.ts';

const document = readFileSync(new URL('../../../11-requirements/fixtures-provenance/sigstore-2.3.1-attestations.json', import.meta.url), 'utf8');
const hex = 'f06fbf5c353cc0db093904b9cac0d53b412d83dff6b80e6047d9786708a38e5c3105cad4e913dfc22dbe8c999b3fe029d47969fe75406843b8163db6fd22f681';
const sri = (h: string) => `sha512-${Buffer.from(h, 'hex').toString('base64')}`;
const SLSA = 'https://slsa.dev/provenance/v1';
const path = '/-/npm/v1/attestations/sigstore@2.3.1';
const observe = async (verifier?: unknown) => {
  const options: any = { packages: {}, raw: { [path]: document } };
  const fake = await fakeRegistry(options);
  options.packages.sigstore = { versions: { '2.3.1': { bytes: Buffer.from('x'), attestations: { url: `${fake.origin}${path}`, provenance: { predicateType: SLSA } } } } };
  try { return await (hosts as any).observeProvenance({ registry: fake.origin, name: 'sigstore', version: '2.3.1', integrity: sri(hex), ...(verifier ? { verifier } : {}) }); } finally { await fake.close(); }
};
// A stand-in verifier that accepts and returns the statement the bundle carries: it tests the reporting, not Sigstore (TC96 does that).
const accepting = async (bundle: any) => ({ verified: true, statement: JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8')) });

test('TC99 verifies GAP1: the commit and the invocation the SLSA statement names are reported, and a statement that names none gives null', async () => {
  const r = await observe(accepting);
  const slsa = r.detail.provenance.attestations.find((a: any) => a.predicateType === SLSA);
  assert.deepEqual(slsa.source, { uri: 'git+https://github.com/sigstore/sigstore-js@refs/heads/main', commit: '46e7056ff9912ebfee5298d94024895a9fea76c0', invocation: 'https://github.com/sigstore/sigstore-js/actions/runs/9116405766/attempts/1' });
  const publish = r.detail.provenance.attestations.find((a: any) => a.predicateType !== SLSA);
  assert.equal(publish.source, null, 'a statement that states no commit gives null, never an invented one');
});

test('TC99 verifies GAP1: without a verifier the source is reported and marked unverified with the rest', async () => {
  const r = await observe();
  const slsa = r.detail.provenance.attestations.find((a: any) => a.predicateType === SLSA);
  assert.equal(slsa.source.commit, '46e7056ff9912ebfee5298d94024895a9fea76c0');
  assert.equal(slsa.unverified, true);
});
