/*---
id: TC21
guid: bf00d55a-6194-43b9-8604-cb26cfe94ec1
verifies: [bf3a9d7e-2e0b-4a84-9336-04fdbee19513]
---*/
// Change Case of CHG10 (dies with the Change): `--sync` makes a head branch a SYNC from main for the hop, is recorded in the result, never turns a shipping hop into a pass, and is refused into main. Green since the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const conf = '.github/.kaal/config/release.conf';
const root = (() => {
  const dir = mkdtempSync(join(tmpdir(), 'sync-flag-'));
  mkdirSync(dirname(join(dir, conf)), { recursive: true });
  writeFileSync(join(dir, conf), 'any -> wire/* -> main\nmain -> kaal/**\n');
  return dir;
})();
const route = (flags: string[]) => {
  const r = spawnSync('node', [cli, 'route', '--root', root, ...flags, '.github/workflows/a.yml'], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined };
};

test('a SYNC head fits the SYNC route and says so; the same delivery without the fact is refused', () => {
  const sync = route(['--from', 'claude/x-sync', '--into', 'kaal/x', '--sync']);
  assert.equal(sync.status, 0);
  assert.equal(sync.result.detail.sync, true);
  const plain = route(['--from', 'claude/x-sync', '--into', 'kaal/x']);
  assert.equal(plain.status, 1);
});

test('--sync into main fits no route and is refused', () => {
  assert.equal(route(['--from', 'claude/x-sync', '--into', 'main', '--sync']).status, 1);
});

test('an explicit SYNC never falls back to a permitted shipping route', () => {
  // wire/x -> main is a permitted shipping hop of the same path; with --sync the source is main, so only a SYNC route can fit.
  assert.equal(route(['--from', 'wire/x', '--into', 'main']).status, 0);
  const sync = route(['--from', 'wire/x', '--into', 'main', '--sync']);
  assert.equal(sync.status, 1);
  assert.equal(sync.result.outcome, 'FAIL');
});

test('an explicit SYNC is judged against SYNC routes only: a shipping route cannot answer main -> wire/x', () => {
  // `any -> wire/* -> main` matches main -> wire/x as a shipping hop; an explicit SYNC must not use it.
  assert.equal(route(['--from', 'main', '--into', 'wire/x']).status, 0, 'without the fact the hop main -> wire/x is a shipping hop');
  const sync = route(['--from', 'claude/x-sync', '--into', 'wire/x', '--sync']);
  assert.equal(sync.status, 1);
});
