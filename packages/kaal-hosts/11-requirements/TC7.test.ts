/*---
id: TC7
guid: 969f0534-2bc7-4c3e-9828-53d580792b59
verifies: [7acd1da9-b3e2-4356-9cec-96f612f45f30]
---*/
// REQ4, through the public command only: HOSTS authenticates as the declared App before it uses any token.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fakeGitHub } from './fixtures-tag/fake-github.ts';
import { codes, createTag, pem } from './fixtures-tag/run.ts';

test('TC7 verifies REQ4: the token is narrowed to one repository and the one permission, and is what creates the tag', async () => {
  const gh = await fakeGitHub({ appId: 4242 });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.status, 0, r.stderr);
    const mint = gh.seen.find((s) => s.path === '/app/installations/7/access_tokens')!;
    assert.deepEqual(mint.body, { repositories: ['r'], permissions: { contents: 'write' } });
    assert.match(gh.seen.find((s) => s.path === '/app')!.auth ?? '', /^Bearer [\w-]+\.[\w-]+\.[\w-]+$/);
    assert.equal(gh.seen.find((s) => s.path === '/repos/o/r/git/refs')!.auth, 'Bearer ghs_fake');
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: an App that GitHub reports with another id than the declaration is refused before any token', async () => {
  const gh = await fakeGitHub({ appId: 4242, reportedAppId: 9999 });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.status, 1);
    assert.ok(codes(r).includes('app-id-mismatch'));
    assert.equal(gh.seen.some((s) => s.path.includes('access_tokens') || s.path.includes('/git/refs')), false);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: an installation wider than the declared ability is refused', async () => {
  const gh = await fakeGitHub({ appId: 4242, installationPermissions: { contents: 'write', administration: 'write', metadata: 'read' } });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.status, 1);
    assert.ok(codes(r).includes('installation-too-wide'));
    assert.equal(gh.seen.some((s) => s.path.includes('access_tokens')), false);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: no key is UNKNOWN, nothing is sent and the key never appears in output', async () => {
  const gh = await fakeGitHub({ appId: 4242 });
  try {
    const r = await createTag(gh.origin, { key: null });
    assert.equal(r.status, 2);
    assert.ok(codes(r).includes('no-key'));
    assert.equal(gh.seen.length, 0);
    assert.doesNotMatch(r.stdout + r.stderr, /BEGIN/);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: the production key is never sent to a test origin', async () => {
  const gh = await fakeGitHub({ appId: 4242 });
  try {
    const r = await createTag(gh.origin, { key: null, productionKey: pem });
    assert.equal(r.status, 1);
    assert.ok(codes(r).includes('production-key-on-test-origin'));
    assert.equal(gh.seen.length, 0);
    assert.doesNotMatch(r.stdout + r.stderr, /BEGIN/);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: a redirect is refused and never followed, so no credential leaves for another origin', async () => {
  const elsewhere = await fakeGitHub({ appId: 4242 });
  const gh = await fakeGitHub({ appId: 4242, redirectTo: elsewhere.origin });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.status, 1);
    assert.ok(codes(r).includes('redirect-refused'));
    assert.equal(elsewhere.seen.length, 0, 'the redirect target received nothing');
  } finally { await gh.close(); await elsewhere.close(); }
});

test('TC7 verifies REQ4: an origin that is not GitHub or loopback is refused before anything is signed', async () => {
  const r = await createTag('https://evil.example');
  assert.equal(r.status, 1);
  assert.ok(codes(r).includes('api-origin-untrusted'));
  assert.doesNotMatch(r.stdout + r.stderr, /BEGIN|Bearer/);
});
