/*---
id: TC628
guid: 9db1f420-05d7-4e40-b85e-263698da2774
verifies: [e0967b24-c402-49ca-a184-e149dac83948]
---*/
// Change Test Case of CHG43: it dies with the Change.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const dir = join(repo, 'engineering/.kaal/wiring/verifier');
const wf = join(repo, 'engineering/.kaal/wiring/workflows');

test('GAP1: the verifier is an exactly pinned dependency with a lockfile', () => {
  assert.ok(existsSync(join(dir, 'package.json')), 'a manifest exists');
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  assert.equal(manifest.private, true);
  assert.deepEqual(Object.keys(manifest.dependencies ?? {}), ['sigstore']);
  assert.match(manifest.dependencies.sigstore, /^\d+\.\d+\.\d+$/, 'an exact version, no range');
  const lock = JSON.parse(readFileSync(join(dir, 'package-lock.json'), 'utf8'));
  assert.equal(lock.packages['node_modules/sigstore'].version, manifest.dependencies.sigstore);
  assert.match(lock.packages['node_modules/sigstore'].integrity, /^sha512-/);
});

test('GAP1: what is not a valid Sigstore bundle is rejected, and no judgement throws', async () => {
  assert.ok(existsSync(join(dir, 'verifier.mjs')), 'the verifier exists');
  const { provenanceVerifier } = await import(join(dir, 'verifier.mjs'));
  assert.equal(typeof provenanceVerifier, 'function');
  assert.equal((await provenanceVerifier({ not: 'a bundle' })).verified, false);
  assert.equal((await provenanceVerifier(null)).verified, false);
});

test('GAP1: a real recorded npm provenance bundle verifies and returns exactly its statement', async () => {
  const { provenanceVerifier } = await import(join(dir, 'verifier.mjs'));
  const bundle = JSON.parse(readFileSync(join(dir, 'fixtures/provenance-bundle.json'), 'utf8'));
  const verdict = await provenanceVerifier(bundle);
  assert.equal(verdict.verified, true);
  const statement = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
  assert.deepEqual(verdict.statement, statement);
  const altered = structuredClone(bundle);
  altered.dsseEnvelope.payload = Buffer.from(JSON.stringify({ ...statement, subject: [] })).toString('base64');
  assert.equal((await provenanceVerifier(altered)).verified, false, 'an altered payload does not verify');
});

test('GAP1: inability to judge throws (UNKNOWN), a rejection returns verified false (FAIL), and the two stay distinct', async () => {
  const { createProvenanceVerifier } = await import(join(dir, 'verifier.mjs'));
  assert.equal(typeof createProvenanceVerifier, 'function');
  const bundle = { mediaType: 'x', dsseEnvelope: { payload: Buffer.from('{}').toString('base64') } };
  const unreachable = Object.assign(new Error('getaddrinfo ENOTFOUND tuf-repo-cdn.sigstore.dev'), { name: 'TUFError' });
  await assert.rejects(async () => createProvenanceVerifier(async () => { throw unreachable; })(bundle), /ENOTFOUND/, 'an unreachable trust root throws and is never turned into a verdict');
  await assert.rejects(async () => createProvenanceVerifier(async () => { throw new TypeError('unexpected'); })(bundle), /unexpected/, 'an unexpected error throws');
  const rejected = Object.assign(new Error('signature does not verify'), { name: 'VerificationError' });
  const verdict = await createProvenanceVerifier(async () => { throw rejected; })(bundle);
  assert.equal(verdict.verified, false, 'a rejected signature is a verdict, not a failure to judge');
});

test('GAP1: the entry hands the verifier to the Confirm library entry, and the workflow installs from the lockfile', () => {
  const entry = readFileSync(join(wf, 'confirm-with-verifier.mjs'), 'utf8');
  assert.match(entry, /verifier/);
  assert.match(entry, /confirm\(/);
  const publishing = readFileSync(join(wf, 'kaal-publishing.yml'), 'utf8');
  assert.match(publishing, /npm ci --ignore-scripts --prefix engineering\/\.kaal\/wiring\/verifier/);
  assert.match(publishing, /confirm-with-verifier\.mjs/);
});
