/*---
id: TC89
guid: 5b3c9e14-72a8-4d06-b1f3-0e8d6a2c7945
verifies: [4f4c72da-be4b-4477-bf09-05b92060956c]
hosts:
  abstraction: npmjs
target: [fake]
---*/
// REQ19, through the public library only: what a package document states publicly (as stated, null when not stated) and the structured result of a stage publish, success and refusal. The run chooses the registry (HOSTS_TARGET_NPMJS); the npm program is a fake.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { stagePublish, viewPackage } from '@kaihacksai/kaal-hosts';
import { registry, unknownBecause } from './fixtures-npmjs/target.ts';
import { sri } from './fixtures-npmjs/fake-registry.ts';
import { tarball } from './fixtures-archive/tar.ts';
import { recorded } from './fixtures-npmjs/recorded-packuments.ts';
import { createHash } from 'node:crypto';

const target = process.env.HOSTS_TARGET_NPMJS;
const skip = unknownBecause(['fake'], target);
const fakeNpm = fileURLToPath(new URL('./fixtures-npmjs/fake-npm.mjs', import.meta.url));
const npm = { program: process.execPath, args: [fakeNpm] };
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const ID = '5f0e9a52-3c1b-4d6e-8a77-2b9d41c0e8f3';
const bytes = Buffer.from('published bytes');

test('TC89 verifies REQ19: view reports stub, the publisher identity, the trusted publisher, the approver and attestations exactly as the document states them', { skip }, async () => {
  const reg = await registry(target, { packages: { pkg: {
    versions: {
      '0.0.0-stage': { bytes, extra: { stub: true } },
      '1.0.0': { bytes, extra: { _npmUser: { name: 'GitHub Actions', email: 'npm-oidc-no-reply@github.com', trustedPublisher: { id: 'github', oidcConfigId: 'oidc:abc-123' }, approver: { name: 'the-owner', email: 'o@example.invalid' } } }, attestations: { url: 'https://example.invalid/att', provenance: { predicateType: 'x' } } },
      '1.1.0': { bytes, extra: { _npmUser: { name: 'someone' } } },
      '2.0.0': { bytes },
    },
  } } });
  try {
    const r = await viewPackage({ name: 'pkg', registry: reg.origin });
    assert.equal(r.outcome, 'PASS');
    const v = Object.fromEntries((r.detail as any).versions.map((x: any) => [x.version, x]));
    assert.equal(v['0.0.0-stage'].stub, true);
    assert.deepEqual([v['1.0.0'].npmUser, v['1.0.0'].trustedPublisher, v['1.0.0'].approver, v['1.0.0'].attestations], ['GitHub Actions', { id: 'github', oidcConfigId: 'oidc:abc-123' }, { name: 'the-owner', email: 'o@example.invalid' }, { url: 'https://example.invalid/att', provenance: { predicateType: 'x' } }]);
    assert.deepEqual([v['1.1.0'].npmUser, v['1.1.0'].trustedPublisher, v['1.1.0'].approver], ['someone', null, null], 'a publisher without a trusted publisher or an approver says null for both');
    // A document that states none of it gives null, never false.
    assert.deepEqual([v['2.0.0'].stub, v['2.0.0'].npmUser, v['2.0.0'].trustedPublisher, v['2.0.0'].approver, v['2.0.0'].attestations], [null, null, null, null, null]);
    assert.equal(v['1.0.0'].integrity, sri(bytes), 'the existing fields are unchanged');
  } finally { await reg.close(); }
});

function staged(dir: string) {
  const file = join(dir, 'x-1.2.3-rc.1.tgz');
  const content = tarball([{ path: 'package/package.json', data: '{"name":"@scope/x","version":"1.2.3-rc.1"}' }, { path: 'package/index.js', data: 'x' }]);
  writeFileSync(file, content);
  return { file, integrity: `sha512-${createHash('sha512').update(content).digest('base64')}` };
}

test('TC89 verifies REQ19: a stage publish returns the stage id, the tarball\'s own name and version, the tag, the integrity HOSTS hashed and the raw output', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-tc89-'));
  try {
    const { file, integrity } = staged(dir);
    const env = { FAKE_NPM_RECORD: join(dir, 'rec') };
    const r = await stagePublish({ file, tag: 'next', npm, env });
    assert.equal(r.outcome, 'PASS', JSON.stringify(r));
    const d = r.detail as any;
    assert.deepEqual([d.stageId, d.name, d.version, d.tag, d.fileIntegrity, d.exitCode], [ID, '@scope/x', '1.2.3-rc.1', 'next', integrity, 0]);
    assert.match(d.stdout, /staged with id/);
    assert.equal(typeof d.npmVersion, 'string');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC89 verifies REQ19: a refusal is FAIL with a null stage id and the raw output, and a success with no readable stage id is UNKNOWN with the raw output kept', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-tc89-'));
  try {
    const { file, integrity } = staged(dir);
    const env = { FAKE_NPM_RECORD: join(dir, 'rec') };
    const refused = await stagePublish({ file, tag: 'next', npm, env: { ...env, FAKE_NPM_EXIT: '1', FAKE_NPM_STDOUT: '', FAKE_NPM_STDERR: 'npm error code E401\n' } });
    assert.equal(refused.outcome, 'FAIL');
    assert.deepEqual(codes(refused), ['npm-refused']);
    const rd = refused.detail as any;
    assert.deepEqual([rd.stageId, rd.name, rd.version, rd.tag, rd.fileIntegrity, rd.exitCode], [null, '@scope/x', '1.2.3-rc.1', 'next', integrity, 1]);
    assert.match(rd.stderr, /E401/);
    const quiet = await stagePublish({ file, tag: 'next', npm, env: { ...env, FAKE_NPM_STDOUT: 'something else entirely\n' } });
    assert.equal(quiet.outcome, 'UNKNOWN');
    assert.deepEqual(codes(quiet), ['stage-id-unrecognised']);
    assert.equal((quiet.detail as any).stageId, null);
    assert.match((quiet.detail as any).stdout, /something else/);
    // An id-shaped line that is not npm's own wording is not read as an id.
    const lookalike = await stagePublish({ file, tag: 'next', npm, env: { ...env, FAKE_NPM_STDOUT: `id ${ID}\n` } });
    assert.equal(lookalike.outcome, 'UNKNOWN');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC89 verifies REQ19: a file that is not a readable package tarball is UNKNOWN and npm is not run', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hosts-tc89-'));
  try {
    const record = join(dir, 'rec');
    const env = { FAKE_NPM_RECORD: record };
    for (const [name, content] of [['plain.tgz', Buffer.from('not a tarball')], ['nomanifest.tgz', tarball([{ path: 'package/index.js', data: 'x' }])], ['noversion.tgz', tarball([{ path: 'package/package.json', data: '{"name":"x"}' }])]] as const) {
      const file = join(dir, name);
      writeFileSync(file, content);
      const r = await stagePublish({ file, tag: 'next', npm, env });
      assert.equal(r.outcome, 'UNKNOWN', name);
      assert.deepEqual(codes(r), ['tarball-unreadable'], name);
    }
    assert.equal(existsSync(record), false, 'npm was asked nothing');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC89 verifies REQ19: real public package documents, recorded from the registry, read as the registry states them (an approved staged version, an unapproved first publication, the placeholder)', { skip }, async () => {
  const cvi = JSON.stringify(recorded['khai-cvi']);
  const hosts = JSON.stringify(recorded['kaal-hosts']);
  const reg = await registry(target, { raw: { '/@kaihacksai%2fkhai-cvi': cvi, '/@kaihacksai%2fkaal-hosts': hosts } });
  try {
    const c = await viewPackage({ name: '@kaihacksai/khai-cvi', registry: reg.origin });
    assert.equal(c.outcome, 'PASS');
    const v = Object.fromEntries((c.detail as any).versions.map((x: any) => [x.version, x]));
    // An approved version published through staging by the GitHub Actions identity.
    assert.deepEqual([v['0.1.0'].npmUser, v['0.1.0'].trustedPublisher, v['0.1.0'].approver], ['GitHub Actions', { id: 'github', oidcConfigId: 'd1f77c94-773e-4cf9-91d4-f3b30d69d596' }, { name: 'kaihacksai', email: 'kai@kaihacks.ai' }]);
    assert.deepEqual([v['0.1.0-rc.1'].npmUser, v['0.1.0-rc.1'].trustedPublisher?.id, v['0.1.0-rc.1'].approver?.name], ['GitHub Actions', 'github', 'kaihacksai']);
    // A manual first publication states no trusted publisher and no approver: null, not false.
    assert.deepEqual([v['0.1.0-rc.0'].npmUser, v['0.1.0-rc.0'].trustedPublisher, v['0.1.0-rc.0'].approver, v['0.1.0-rc.0'].stub], ['kaihacksai', null, null, null]);
    assert.equal(v['0.0.0-stage'].stub, true);
    assert.ok(Object.values(v).every((x: any) => x.attestations === null), 'these documents state no attestations (dist.signatures is not one)');
    assert.deepEqual(Object.keys(c.detail as object).includes('attestations'), false, 'attestations are per version');
    const h = await viewPackage({ name: '@kaihacksai/kaal-hosts', registry: reg.origin });
    const hv = Object.fromEntries((h.detail as any).versions.map((x: any) => [x.version, x]));
    assert.equal(hv['0.0.0-stage'].stub, true);
    assert.deepEqual([hv['0.0.1-rc.0'].stub, hv['0.0.1-rc.0'].trustedPublisher, hv['0.0.1-rc.0'].integrity], [null, null, 'sha512-6VoFrVnu8gNYd6EB3LZqEMMqq783lCzMGxvaUBgYOjPxkVFzhl+RKaZ8Myaj+BXHRRe0rQ37q8OxxdhChN1Iag==']);
  } finally { await reg.close(); }
});

test('TC89 verifies REQ19: attestations are read where the registry puts them (dist.attestations: url and provenance predicate type), and nowhere else', { skip }, async () => {
  const reg = await registry(target, { raw: {
    '/sigstore': JSON.stringify(recorded.sigstore),
    // A document that puts "attestations" at the root of a version, not in dist, states no attestation for it.
    '/misplaced': JSON.stringify({ name: 'misplaced', 'dist-tags': {}, time: {}, versions: { '1.0.0': { name: 'misplaced', version: '1.0.0', attestations: { url: 'https://example.invalid/x', provenance: { predicateType: 'y' } }, dist: { tarball: 'http://127.0.0.1/x.tgz', integrity: 'sha512-x' } } } }),
    // An attestations object that states less than usual is reported as stated: no address, no provenance.
    '/partial': JSON.stringify({ name: 'partial', 'dist-tags': {}, time: {}, versions: { '1.0.0': { name: 'partial', version: '1.0.0', dist: { tarball: 'http://127.0.0.1/x.tgz', attestations: {} } } } }),
  } });
  try {
    const s = await viewPackage({ name: 'sigstore', registry: reg.origin });
    const v = Object.fromEntries((s.detail as any).versions.map((x: any) => [x.version, x]));
    // A real version published with provenance, as the registry states it.
    assert.deepEqual(v['2.3.1'].attestations, { url: 'https://registry.npmjs.org/-/npm/v1/attestations/sigstore@2.3.1', provenance: { predicateType: 'https://slsa.dev/provenance/v1' } });
    assert.ok(v['0.2.0'].attestations?.provenance?.predicateType, 'an older version with provenance');
    assert.equal(v['0.0.0'].attestations, null, 'a version published without attestations says null');
    const m = await viewPackage({ name: 'misplaced', registry: reg.origin });
    assert.equal((m.detail as any).versions[0].attestations, null, 'a root-level attestations field is not the registry\'s structure and is not read');
    const p = await viewPackage({ name: 'partial', registry: reg.origin });
    assert.deepEqual((p.detail as any).versions[0].attestations, { url: null, provenance: null });
  } finally { await reg.close(); }
});
