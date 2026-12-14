/*---
id: TC29
guid: 8896e4b5-ed8d-40ee-9600-b59dd5742ecd
verifies: [34560e1d-07ce-4d2d-a042-f208fb5c93b3]
---*/
// Change Case of CHG11 (dies with the Change): an explicit SYNC of main into a collector is not refused by the collector's reserved step whatever packages main changed; guards keep a non-SYNC mixed delivery refused, a SYNC into main refused and a path without a SYNC route refused. Runs the built command. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const tree = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-folder-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};
const route = (root: string, from: string, into: string, paths: string[], sync = false) => {
  const r = spawnSync('node', [cli, 'route', '--root', root, '--from', from, '--into', into, ...(sync ? ['--sync'] : []), ...paths], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined };
};
const releases = 'any -> kaal/releases/* -> main\nmain -> kaal/*/*\n';
const tests = 'any -> kaal/tests/* -> main\nmain -> kaal/*/*\n';
const both = { 'packages/kaal-releases/.kaal/config/release.conf': releases, 'packages/kaal-tests/.kaal/config/release.conf': tests };
const paths = ['packages/kaal-releases/x.md', 'packages/kaal-tests/x.md'];

test('a SYNC of main into a collector passes whatever main changed in other packages', () => {
  const r = route(tree(both), 'main', 'kaal/releases/x', paths, true);
  assert.equal(r.status, 0, JSON.stringify(r.result));
  assert.equal(r.result.detail.sync, true);
});

test('guard: the same paths in a pull request that is not a SYNC stay refused', () => {
  assert.equal(route(tree(both), 'feature/x', 'kaal/releases/x', paths).status, 1);
});

test('guard: a SYNC into main is refused', () => {
  assert.equal(route(tree(both), 'main', 'main', paths, true).status, 1);
});

test('guard: a path whose config declares no SYNC route cannot ride a SYNC', () => {
  const root = tree({ 'packages/kaal-releases/.kaal/config/release.conf': 'any -> kaal/releases/* -> main\n' });
  assert.equal(route(root, 'main', 'kaal/releases/x', ['packages/kaal-releases/x.md'], true).status, 1);
});
