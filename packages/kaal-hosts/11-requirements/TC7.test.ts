/*---
id: TC7
guid: 969f0534-2bc7-4c3e-9828-53d580792b59
verifies: [7acd1da9-b3e2-4356-9cec-96f612f45f30]
hosts:
  abstraction: github
target: [fake]
---*/
// REQ4, through the public library only: HOSTS authenticates as the declared App before it uses any token.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scenario, unknownBecause } from './fixtures-tag/target.ts';
import { codes, createTag, pem } from './fixtures-tag/run.ts';

// The run chooses the target. A Case that supports only the fake is UNKNOWN against anything else, and when the run chose nothing.
const target = process.env.HOSTS_TARGET_GITHUB;
const skip = unknownBecause(['fake'], target);

test('TC7 verifies REQ4: the token is narrowed to one repository and the one permission, and is what creates the tag', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242 });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'PASS');
    const mint = gh.seen.find((s) => s.path === '/app/installations/7/access_tokens')!;
    assert.deepEqual(mint.body, { repositories: ['r'], permissions: { contents: 'write' } });
    assert.match(gh.seen.find((s) => s.path === '/app')!.auth ?? '', /^Bearer [\w-]+\.[\w-]+\.[\w-]+$/);
    assert.equal(gh.seen.find((s) => s.path === '/repos/o/r/git/refs')!.auth, 'Bearer ghs_fake');
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: an App that GitHub reports with another id than the declaration is refused before any token', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242, reportedAppId: 9999 });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'FAIL');
    assert.ok(codes(r).includes('app-id-mismatch'));
    assert.equal(gh.seen.some((s) => s.path.includes('access_tokens') || s.path.includes('/git/refs')), false);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: an installation wider than the declared ability is refused', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242, installationPermissions: { contents: 'write', administration: 'write', metadata: 'read' } });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'FAIL');
    assert.ok(codes(r).includes('installation-too-wide'));
    assert.equal(gh.seen.some((s) => s.path.includes('access_tokens')), false);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: no key is UNKNOWN, nothing is sent and the key never appears in output', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242 });
  try {
    const r = await createTag(gh.origin, { key: null });
    assert.equal(r.outcome, 'UNKNOWN');
    assert.ok(codes(r).includes('no-key'));
    assert.equal(gh.seen.length, 0);
    assert.doesNotMatch(r.text, /BEGIN/);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: the production key is never sent to a test origin', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242 });
  try {
    const r = await createTag(gh.origin, { key: null, productionKey: pem });
    assert.equal(r.outcome, 'FAIL');
    assert.ok(codes(r).includes('production-key-on-test-origin'));
    assert.equal(gh.seen.length, 0);
    assert.doesNotMatch(r.text, /BEGIN/);
  } finally { await gh.close(); }
});

test('TC7 verifies REQ4: a redirect is refused and never followed, so no credential leaves for another origin', { skip }, async () => {
  const elsewhere = await scenario(target, { appId: 4242 });
  const gh = await scenario(target, { appId: 4242, redirectTo: elsewhere.origin });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'FAIL');
    assert.ok(codes(r).includes('redirect-refused'));
    assert.equal(elsewhere.seen.length, 0, 'the redirect target received nothing');
  } finally { await gh.close(); await elsewhere.close(); }
});

test('TC7 verifies REQ4: an origin that is not GitHub or loopback is refused before anything is signed', { skip }, async () => {
  const r = await createTag('https://evil.example');
  assert.equal(r.outcome, 'FAIL');
  assert.ok(codes(r).includes('api-origin-untrusted'));
  assert.doesNotMatch(r.text, /BEGIN|Bearer/);
});

// What GitHub establishes is a finding. What it does not say is UNKNOWN. A command that cannot reach GitHub has an execution error. Nothing is written and no secret is printed in any of them.
const noSecret = (r: { text: string }) => assert.doesNotMatch(r.text, /BEGIN|ghs_fake|Bearer/);
const writesOf = (gh: { seen: { method: string; path: string }[] }) => gh.seen.filter((s) => s.method === 'POST' && s.path.includes('/git/refs'));

for (const [why, respond, status, code] of [
  ['GitHub rejects the App credential', { 'GET /app': { status: 401 } }, 'FAIL', 'app-authentication-refused'],
  ['GitHub is unavailable when proving the App', { 'GET /app': { status: 503 } }, 'UNKNOWN', 'github-unavailable'],
  ['the App is not installed on the repository', { 'GET /repos/o/r/installation': { status: 404 } }, 'FAIL', 'installation-missing'],
  ['GitHub fails when reading the installation', { 'GET /repos/o/r/installation': { status: 500 } }, 'UNKNOWN', 'github-unavailable'],
  ['GitHub refuses the installation token', { 'POST /app/installations/7/access_tokens': { status: 403 } }, 'FAIL', 'token-refused'],
  ['GitHub fails when issuing the installation token', { 'POST /app/installations/7/access_tokens': { status: 502 } }, 'UNKNOWN', 'github-unavailable'],
] as const) {
  test(`TC7 verifies REQ4: ${why} is ${status === 'FAIL' ? 'a finding' : 'UNKNOWN'}, with nothing written`, { skip }, async () => {
    const gh = await scenario(target, { appId: 4242, respond });
    try {
      const r = await createTag(gh.origin);
      assert.equal(r.outcome, status);
      assert.notEqual(r.outcome, 'ERROR', 'GitHub answered, so this is a result and not an execution error');
      assert.ok(codes(r).includes(code), JSON.stringify(r.diagnostics));
      assert.equal(writesOf(gh).length, 0);
      noSecret(r);
    } finally { await gh.close(); }
  });
}

test('TC7 verifies REQ4: a GitHub that cannot be reached is an execution error, never a finding', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242 });
  const origin = gh.origin;
  await gh.close();
  const r = await createTag(origin);
  assert.equal(r.outcome, 'ERROR');
  noSecret(r);
});
