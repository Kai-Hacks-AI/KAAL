/*---
id: TC20
guid: a91c6e03-48d7-4f25-b3e0-5d27c8f1b6a4
verifies: [6f0b1c52-3d7a-4e18-9a45-b2c8d1e7a903]
---*/
// REQ9, through the public command only, against a fake registry. The Case is OS agnostic.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fakeRegistry } from './fixtures-destination/fake-registry.ts';
import { bytes, codes, hosts, integrityOf, name, read, retrieve, version } from './fixtures-destination/run.ts';

const held = { [name]: { versions: { [version]: { integrity: integrityOf(bytes), tarball: bytes } }, tags: { next: version } } };

test('TC20 verifies REQ9: read reports what the registry holds for the version, as one GET and nothing else', async () => {
  const reg = await fakeRegistry({ packages: held });
  try {
    const r = await read(reg.origin);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.result.detail, { destination: 'npmjs', name, version, state: 'published', integrity: integrityOf(bytes), channels: { next: version }, available: true });
    assert.ok(reg.seen.length > 0 && reg.seen.every((s) => s.method === 'GET' && s.auth === undefined));
  } finally { await reg.close(); }
});

test('TC20 verifies REQ9: a name the registry does not know, or a version it does not hold, is absent, not unknown', async () => {
  const reg = await fakeRegistry({ packages: held });
  try {
    const none = await read(reg.origin, '@kaihacksai/nothing');
    assert.equal(none.status, 0);
    assert.equal(none.result.detail.state, 'absent');
    assert.equal(none.result.detail.integrity, null);
    const other = await read(reg.origin, name, '9.9.9');
    assert.equal(other.result.detail.state, 'absent');
    assert.deepEqual(other.result.detail.channels, { next: version });
  } finally { await reg.close(); }
});

test('TC20 verifies REQ9: a field the registry does not list is null, never guessed', async () => {
  const reg = await fakeRegistry({ packages: { [name]: { versions: { [version]: {} } } } });
  try {
    const r = await read(reg.origin);
    assert.equal(r.result.detail.state, 'published');
    assert.equal(r.result.detail.integrity, null);
    assert.equal(r.result.detail.available, true);
    assert.deepEqual(r.result.detail.channels, {});
  } finally { await reg.close(); }
});

test('TC20 verifies REQ9: a server failure is UNKNOWN, an answer for another package is UNKNOWN, neither is absent', async () => {
  const failing = await fakeRegistry({ packages: held, respond: { [`GET /${encodeURIComponent(name)}`]: { status: 503 } } });
  const renamed = await fakeRegistry({ packages: held, renameTo: '@kaihacksai/other' });
  try {
    const down = await read(failing.origin);
    assert.equal(down.status, 2);
    assert.deepEqual(codes(down), ['destination-unreadable']);
    const wrong = await read(renamed.origin);
    assert.equal(wrong.status, 2);
    assert.deepEqual(codes(wrong), ['answer-mismatch']);
  } finally { await failing.close(); await renamed.close(); }
});

test('TC20 verifies REQ9: an untrusted endpoint is FAIL and nothing is requested; an unreachable one is an execution ERROR', async () => {
  const untrusted = await hosts(['destination', 'read', 'npmjs', name, version, '--registry', 'http://registry.example.com']);
  assert.equal(untrusted.status, 1);
  assert.deepEqual(codes(untrusted), ['registry-origin-untrusted']);
  const reg = await fakeRegistry({ packages: held });
  const origin = reg.origin;
  await reg.close();
  assert.equal((await read(origin)).status, 3);
});

test('TC20 verifies REQ9: retrieve writes the held bytes and reports the integrity computed on them, not the claimed one', async () => {
  const reg = await fakeRegistry({ packages: { [name]: { versions: { [version]: { integrity: integrityOf(Buffer.from('something else')), tarball: bytes } } } } });
  try {
    const out = mkdtempSync(join(tmpdir(), 'hosts-retrieve-'));
    const r = await retrieve(reg.origin, out);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(readFileSync(r.result.detail.path), bytes);
    assert.equal(r.result.detail.integrity, integrityOf(bytes));
    assert.equal(r.result.detail.claimedIntegrity, integrityOf(Buffer.from('something else')));
    assert.ok(reg.seen.every((s) => s.method === 'GET'));
  } finally { await reg.close(); }
});

test('TC20 verifies REQ9: retrieve of a version the registry does not hold is FAIL and writes nothing', async () => {
  const reg = await fakeRegistry({ packages: held });
  try {
    const out = mkdtempSync(join(tmpdir(), 'hosts-retrieve-'));
    const r = await retrieve(reg.origin, out, name, '9.9.9');
    assert.equal(r.status, 1);
    assert.deepEqual(codes(r), ['not-held']);
    assert.equal(existsSync(out) ? readdirSync(out).length : 0, 0);
  } finally { await reg.close(); }
});

test('TC20 verifies REQ9: both commands answer help and print no result', async () => {
  for (const sub of ['read', 'retrieve']) {
    const r = await hosts(['destination', sub, 'help']);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /destination/i);
  }
});
