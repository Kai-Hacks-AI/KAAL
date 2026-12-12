/*---
id: TC30
guid: 8236ad6d-6a27-419a-bcd5-4bb1853ce4e9
verifies: [1fea8c14-c7fe-495b-b500-2a6c3f5a177d]
---*/
// Change Case of CHG11 (dies with the Change): a SYNC that changes no path passes with no paths; without --sync no path stays UNKNOWN, and a SYNC into main is refused. Runs the built command. RED until the DO.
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
const conf = { 'packages/kaal-releases/.kaal/config/release.conf': 'any -> kaal/releases/* -> main\nmain -> kaal/*/*\n' };

test('--sync with no path is PASS with no paths', () => {
  const r = route(tree(conf), 'main', 'kaal/releases/x', [], true);
  assert.equal(r.status, 0, JSON.stringify(r.result));
  assert.deepEqual(r.result.detail.paths, []);
  assert.equal(r.result.detail.sync, true);
});

test('guard: no path without --sync stays UNKNOWN', () => {
  assert.equal(route(tree(conf), 'feature/x', 'kaal/releases/x', []).status, 2);
});

test('--sync into main with no path is refused', () => {
  assert.equal(route(tree(conf), 'main', 'main', [], true).status, 1);
});
