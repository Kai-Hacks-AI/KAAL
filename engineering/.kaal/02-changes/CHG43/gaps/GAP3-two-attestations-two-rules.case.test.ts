/*---
id: TC777
guid: 35d22cd9-de4e-49af-9937-12a142c20d07
verifies: [fcf3e924-dfa7-4d3c-8559-28e30b6185fb]
---*/
// Change Test Case of CHG43 (amendment 1): it dies with the Change. npm's two attestations are judged by their own rules, offline, against the
// pinned trust material: the SLSA provenance by its Fulcio certificate chain, its Rekor entry and the GitHub Actions issuer; the publish attestation
// by npm's registry key, which must be an attestation key valid when it signed. Evidence that contradicts is `verified: false` (HOSTS: FAIL).
// Evidence the snapshot cannot judge (a key, an authority or a log it does not hold, a kind it does not know) throws (HOSTS: UNKNOWN). The bundles
// are npm's real pair for sigstore@2.3.1; every variant changes one thing.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PUBLISH, SLSA, bundleOf, insideWindow, load, manifestOf, statementOf, trustVariant, withStatement } from './provenance.fixture.ts';

const verifierWith = async (options: Record<string, unknown> = {}) => (await load()).createProvenanceVerifier({ now: () => insideWindow(manifestOf()), ...options });
const ATTESTATION_KEY = 'SHA256:jl3bwswu80PjjokCgh0o2w5c2U4LhQAE57gj9cz1kzA';

for (const kind of [SLSA, PUBLISH]) {
  test(`GAP3: the recorded ${kind} bundle verifies offline and returns exactly the statement it carries`, async () => {
    const bundle = bundleOf(kind);
    const verdict = await (await verifierWith())(bundle);
    assert.equal(verdict.verified, true);
    assert.deepEqual(verdict.statement, statementOf(bundle));
  });
  test(`GAP3: the recorded ${kind} bundle with an altered statement does not verify`, async () => {
    const bundle = bundleOf(kind);
    const altered = withStatement(bundle, { ...statementOf(bundle), subject: [] });
    assert.deepEqual(await (await verifierWith())(altered), { verified: false });
  });
}

test('GAP3: the SLSA provenance must come from the GitHub Actions issuer: required to come from another issuer, the same bundle does not verify', async () => {
  const { GITHUB_ACTIONS_ISSUER } = await load();
  assert.equal(GITHUB_ACTIONS_ISSUER, 'https://token.actions.githubusercontent.com');
  assert.deepEqual(await (await verifierWith({ issuer: 'https://gitlab.com' }))(bundleOf(SLSA)), { verified: false });
});

test('GAP3: the publish attestation does not verify under a known attestation key used outside its validity window', async () => {
  const trustDir = await trustVariant(({ keys }) => { for (const k of keys.keys) if (k.keyId === ATTESTATION_KEY) k.publicKey.validFor.end = '2024-01-01T00:00:00.000Z'; });
  assert.deepEqual(await (await verifierWith({ trustDir }))(bundleOf(PUBLISH)), { verified: false });
});

test('GAP3: the publish attestation is not judged by a key the snapshot does not hold, or holds only for signatures', async () => {
  const unknown = bundleOf(PUBLISH); unknown.verificationMaterial.publicKey.hint = 'SHA256:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  await assert.rejects((await verifierWith())(unknown), /key/);
  const trustDir = await trustVariant(({ keys }) => { keys.keys = keys.keys.filter((k: any) => !(k.keyId === ATTESTATION_KEY && k.keyUsage === 'npm:attestations')); });
  await assert.rejects((await verifierWith({ trustDir }))(bundleOf(PUBLISH)), /key/);
});

test('GAP3: the SLSA provenance is not judged when the snapshot holds no authority that issued its certificate', async () => {
  const trustDir = await trustVariant(({ root }) => { root.certificateAuthorities = []; });
  await assert.rejects((await verifierWith({ trustDir }))(bundleOf(SLSA)), /authority/);
});

for (const kind of [SLSA, PUBLISH]) {
  test(`GAP3: the ${kind} bundle is not judged when the snapshot holds no Rekor log of its entry`, async () => {
    const trustDir = await trustVariant(({ root }) => { root.tlogs = []; });
    await assert.rejects((await verifierWith({ trustDir }))(bundleOf(kind)), /log/);
  });
}

test('GAP3: a statement of any other kind is not judged', async () => {
  const bundle = bundleOf(SLSA);
  await assert.rejects((await verifierWith())(withStatement(bundle, { ...statementOf(bundle), predicateType: 'https://in-toto.io/attestation/other/v1' })), /kind/);
});

test('GAP3: a statement signed with the other kind\'s material does not verify', async () => {
  const publish = bundleOf(PUBLISH), slsa = bundleOf(SLSA);
  assert.deepEqual(await (await verifierWith())(withStatement(publish, { ...statementOf(publish), predicateType: SLSA })), { verified: false });
  assert.deepEqual(await (await verifierWith())(withStatement(slsa, { ...statementOf(slsa), predicateType: PUBLISH })), { verified: false });
});

for (const [why, bundle] of [['null', null], ['an empty object', {}], ['a payload that is not JSON', { dsseEnvelope: { payload: Buffer.from('not json').toString('base64') } }]] as const) {
  test(`GAP3: ${why} is not a bundle and does not verify`, async () => {
    assert.deepEqual(await (await verifierWith())(bundle), { verified: false });
  });
}
