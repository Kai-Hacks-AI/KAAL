/*---
id: TC776
guid: 9c360321-9cd5-4fca-9e8c-44fa8b613d75
verifies: [0b44f303-2a48-4309-b5b0-865698343fd2]
---*/
// Change Test Case of CHG43 (amendment 1): it dies with the Change. The trust material is pinned and versioned in Engineering's verifier folder,
// its files are held to the SHA-256 digests its manifest records (computed with Foundation), and it expires: at most 90 days after retrieval and
// never later than an earlier authoritative expiry. Material that is expired, missing, altered or whose manifest claims a later expiry makes the
// verifier refuse to judge (it throws, so HOSTS reads UNKNOWN), never PASS and never FAIL. "Now" is injected: no assertion depends on today.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { SLSA, bundleOf, insideWindow, load, manifestOf, sha256Of, trustVariant, verifierSource, workflowSource } from './provenance.fixture.ts';

const DAY = 86_400_000;
const sourceManifest = () => JSON.parse(readFileSync(join(verifierSource, 'trust/manifest.json'), 'utf8'));

test('GAP2: the trust folder holds the Sigstore trusted root and npm\'s keys, each named with its source and its Foundation SHA-256', async () => {
  const m = sourceManifest();
  assert.equal(typeof m.version, 'string'); assert.ok(m.version.length > 0, 'the material is versioned');
  const names = m.files.map((f: any) => f.name);
  for (const name of ['npm-keys.json', 'trusted-root.json']) {
    assert.ok(names.includes(name), `${name} is pinned`);
    assert.match(m.files.find((f: any) => f.name === name).source, /^https:\/\//, `${name} names where it was read`);
  }
  assert.ok(names.includes('acquisition/acquisition.json'), 'the acquisition evidence is pinned with the material (TC780)');
  for (const f of m.files) assert.equal(f.sha256, await sha256Of(readFileSync(join(verifierSource, 'trust', f.name))), `${f.name} is the file its manifest records`);
  const root = JSON.parse(readFileSync(join(verifierSource, 'trust/trusted-root.json'), 'utf8'));
  assert.ok(root.certificateAuthorities?.length > 0 && root.tlogs?.length > 0, 'the trusted root holds Fulcio authorities and Rekor logs');
  const keys = JSON.parse(readFileSync(join(verifierSource, 'trust/npm-keys.json'), 'utf8'));
  assert.ok(keys.keys.some((k: any) => k.keyUsage === 'npm:attestations'), 'npm\'s attestation keys are held');
});

test('GAP2: the expiry is at most 90 days after retrieval and never later than an authoritative expiry; refresh is due with 30 days left', () => {
  const m = sourceManifest();
  assert.equal(m.maxAgeDays, 90); assert.equal(m.refreshDueDays, 30);
  const retrieved = Date.parse(m.retrieved), expires = Date.parse(m.expires);
  assert.ok(Number.isFinite(retrieved) && Number.isFinite(expires) && expires > retrieved);
  assert.ok(expires <= retrieved + 90 * DAY, 'never longer than 90 days');
  assert.ok(Array.isArray(m.authoritativeExpiries) && m.authoritativeExpiries.length > 0, 'the authoritative expiries read with the material are recorded');
  for (const a of m.authoritativeExpiries) {
    assert.equal(typeof a.source, 'string');
    assert.ok(expires <= Date.parse(a.expires), `never later than ${a.source} (${a.expires})`);
  }
});

test('GAP2 (review of #5290): before its retrieval the material is not judged, so a future-dated manifest cannot extend its window', async () => {
  const { createProvenanceVerifier, trustStatus } = await load();
  const m = manifestOf();
  const before = new Date(Date.parse(m.retrieved) - 1);
  await assert.rejects(createProvenanceVerifier({ now: () => before })(bundleOf(SLSA)), /future/);
  const status = trustStatus({ now: () => before });
  assert.deepEqual([status.outcome, status.refreshDue], ['UNKNOWN', true]); assert.match(status.reason, /future/);
  // A manifest dated a year ahead, inside its rules otherwise, is not judged today either.
  const later = await trustVariant(({ manifest }) => { const shift = 365 * DAY; manifest.retrieved = new Date(Date.parse(manifest.retrieved) + shift).toISOString(); manifest.expires = new Date(Date.parse(manifest.retrieved) + 30 * DAY).toISOString(); manifest.authoritativeExpiries = [{ source: 'TUF root.json', expires: '2999-01-01T00:00:00Z' }]; });
  await assert.rejects(createProvenanceVerifier({ trustDir: later, now: () => insideWindow(m) })(bundleOf(SLSA)), /future/);
});

test('GAP2: inside its window the material judges; from its expiry on, the verifier refuses to judge', async () => {
  const { createProvenanceVerifier } = await load();
  const m = manifestOf();
  assert.equal((await createProvenanceVerifier({ now: () => insideWindow(m) })(bundleOf(SLSA))).verified, true);
  await assert.rejects(createProvenanceVerifier({ now: () => new Date(m.expires) })(bundleOf(SLSA)), /expired/);
  await assert.rejects(createProvenanceVerifier({ now: () => new Date(Date.parse(m.expires) + 400 * DAY) })(bundleOf(SLSA)), /expired/);
});

for (const [why, make, pattern] of [
  ['a trusted root that is not the file its manifest records', () => trustVariant(({ root }) => { root.mediaType = `${root.mediaType} `; }, false), /digest/],
  ['npm keys that are not the file their manifest records', () => trustVariant(({ keys }) => { keys.keys = keys.keys.slice(1); }, false), /digest/],
  ['a manifest that claims more than 90 days', () => trustVariant(({ manifest }) => { manifest.expires = new Date(Date.parse(manifest.retrieved) + 91 * DAY).toISOString(); manifest.authoritativeExpiries = []; }), /90 days/],
  ['a manifest that claims an expiry later than an authoritative one', () => trustVariant(({ manifest }) => { manifest.authoritativeExpiries = [{ source: 'TUF root.json', expires: new Date(Date.parse(manifest.retrieved) + 10 * DAY).toISOString() }]; }), /authoritative/],
  ['a manifest that records no authoritative expiry', () => trustVariant(({ manifest }) => { delete manifest.authoritativeExpiries; }), /authoritative/],
  ['a missing trusted root', async () => { const d = await trustVariant(() => {}); rmSync(join(d, 'trusted-root.json')); return d; }, /trusted-root\.json/],
  ['a missing manifest', async () => { const d = await trustVariant(() => {}); rmSync(join(d, 'manifest.json')); return d; }, /manifest/],
] as const) {
  test(`GAP2: ${why} makes the verifier refuse to judge, never a verdict`, async () => {
    const { createProvenanceVerifier } = await load();
    const trustDir = await make();
    await assert.rejects(createProvenanceVerifier({ trustDir, now: () => insideWindow(manifestOf()) })(bundleOf(SLSA)), pattern);
  });
}

test('GAP2: the status names the days that remain, refresh due from 30 days, expired from the expiry', async () => {
  const { trustStatus } = await load();
  const m = manifestOf(); const expires = Date.parse(m.expires);
  const at = (t: number) => trustStatus({ now: () => new Date(t) });
  const early = at(expires - 31 * DAY);
  assert.deepEqual([early.outcome, early.refreshDue, early.expired, early.daysRemaining], ['PASS', false, false, 31]);
  const due = at(expires - 30 * DAY);
  assert.deepEqual([due.outcome, due.refreshDue, due.expired], ['PASS', true, false]);
  const gone = at(expires);
  assert.deepEqual([gone.outcome, gone.refreshDue, gone.expired], ['UNKNOWN', true, true]);
  assert.equal(gone.version, m.version);
});

test('GAP2: the status command needs no installed dependency, prints one JSON line and never fails its step', () => {
  const bare = join(mkdtempSync(join(tmpdir(), 'chg43-bare-')), 'provenance');
  cpSync(verifierSource, bare, { recursive: true, filter: (s) => !s.includes('node_modules') });
  const run = (...a: string[]) => spawnSync(process.execPath, [join(bare, 'verifier.mjs'), 'status', ...a], { encoding: 'utf8' });
  const ok = run('--now', new Date(Date.parse(sourceManifest().retrieved) + 1 * DAY).toISOString());
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(JSON.parse(ok.stdout.trim()).outcome, 'PASS');
  const expired = run('--now', '2999-01-01T00:00:00Z');
  assert.equal(expired.status, 0); assert.equal(JSON.parse(expired.stdout.trim()).outcome, 'UNKNOWN');
  writeFileSync(join(bare, 'trust/manifest.json'), 'not json');
  const broken = run();
  assert.equal(broken.status, 0); assert.equal(JSON.parse(broken.stdout.trim()).outcome, 'UNKNOWN');
});

test('GAP2: both publishing jobs report the trust status as information', () => {
  const w = readFileSync(workflowSource, 'utf8');
  const prepare = w.slice(w.indexOf('  prepare-publishing:'), w.indexOf('\n  stage-publishing:'));
  const confirm = w.slice(w.indexOf('  confirm-publishing:'));
  for (const [name, job] of [['prepare publishing', prepare], ['confirm publishing', confirm]]) {
    assert.match(job, /node \.github\/scripts\/provenance\/verifier\.mjs status/, `${name} reports the days that remain`);
  }
});
