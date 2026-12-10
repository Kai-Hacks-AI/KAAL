/*---
id: TC19
guid: 7c1d2e44-5b0a-4f6e-9a3b-0d8e21f4a6c9
verifies: [1ab50406-e1da-4a8f-bb9b-5e049dd41fdf]
---*/
// Permanent requirement Case: `next` names the legal next versions from the release records' version fields only (never paths), UNKNOWN when none exist, ERROR on misuse. Runs the built command; reaches no other capability.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const cli = join(pkg, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const run = (args: string[]) => spawnSync('node', [cli, ...args], { encoding: 'utf8' });
const root = (versions: string[]): string => {
  const dir = mkdtempSync(join(tmpdir(), 'next-'));
  versions.forEach((v, i) => {
    // The path is deliberately unrelated to the version: identity and version come from the record.
    const folder = join(dir, '02-releases', `somewhere-${i}`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'release.md'), `---\nid: REL${i + 1}\nkind: release\nguid: 00000000-0000-4000-8000-00000000000${i}\nversion: ${v}\n---\n`);
  });
  return dir;
};
const next = (dir: string) => {
  const r = run(['next', '--root', dir]);
  return { status: r.status, body: JSON.parse(r.stdout || '{}') };
};

test('after a prerelease: its next prerelease and its stable version', () => {
  const r = next(root(['0.0.1-rc.0']));
  assert.equal(r.status, 0);
  assert.deepEqual(r.body.detail.next, ['0.0.1-rc.1', '0.0.1']);
});

test('the highest version counts, wherever the records sit', () => {
  const r = next(root(['0.0.1-rc.0', '0.0.1-rc.1']));
  assert.deepEqual(r.body.detail.next, ['0.0.1-rc.2', '0.0.1']);
});

test('after a stable version: patch, minor and major, each as its first prerelease', () => {
  const r = next(root(['0.0.1']));
  assert.equal(r.status, 0);
  assert.deepEqual(r.body.detail.next, ['0.0.2-rc.0', '0.1.0-rc.0', '1.0.0-rc.0']);
});

test('no records: UNKNOWN, the Owner is asked and nothing is guessed', () => {
  const r = next(root([]));
  assert.equal(r.status, 2);
  assert.equal(r.body.detail?.next, undefined);
});

test('a stable and a prerelease of one version: the stable is the highest', () => {
  const r = next(root(['0.0.1-rc.3', '0.0.1']));
  assert.deepEqual(r.body.detail.next, ['0.0.2-rc.0', '0.1.0-rc.0', '1.0.0-rc.0']);
});

test('a version that cannot be read is UNKNOWN, never skipped', () => {
  assert.equal(next(root(['0.0.1-rc.0', 'next'])).status, 2);
});

test('a missing --root is misuse, ERROR', () => {
  const r = run(['next']);
  assert.equal(r.status, 3);
  assert.match(r.stdout, /--root/, 'names the missing flag');
});
