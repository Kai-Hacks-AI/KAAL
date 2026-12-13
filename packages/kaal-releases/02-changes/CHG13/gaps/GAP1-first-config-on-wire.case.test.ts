/*---
id: TC32
guid: 3e410d0d-fe10-495b-9e1d-ec34958fefb9
verifies: [908bd262-bf91-438c-8762-b4abe5e2b5af]
---*/
// Change Case of CHG13 (dies with the Change): a folder's first route config fits wire/* into main; an existing config is still governed by its own routes; nothing else rides on that exemption. Runs the built command. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const tree = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'first-conf-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};
const route = (root: string, from: string, into: string, paths: string[]) => {
  const r = spawnSync('node', [cli, 'route', '--root', root, '--from', from, '--into', into, ...paths], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined };
};
const github = { '.github/.kaal/config/release.conf': 'any -> wire/* -> main\n' };
const first = ['.agents/.kaal/config/release.conf', '.claude/.kaal/config/release.conf'];

test('two first configs pass from wire/x into main', () => {
  const r = route(tree(github), 'wire/x', 'main', first);
  assert.equal(r.status, 0, JSON.stringify(r.result));
});

test('guard: the same first configs pass from an ordinary branch, as today', () => {
  assert.equal(route(tree(github), 'feature/x', 'main', first).status, 0);
});

test('guard: a config that exists on main stays governed by its own routes: an edit from engineering/x fails, from wire/x it passes', () => {
  const root = tree({ ...github, '.agents/.kaal/config/release.conf': 'any -> wire/* -> main\n' });
  assert.equal(route(root, 'engineering/x', 'main', ['.agents/.kaal/config/release.conf']).status, 1);
  assert.equal(route(root, 'wire/x', 'main', ['.agents/.kaal/config/release.conf']).status, 0);
});

test('guard: only the config file is exempt: another file of the new folder is still refused on wire/x', () => {
  assert.equal(route(tree(github), 'wire/x', 'main', ['.agents/.kaal/config/release.conf', '.agents/skills/a.md']).status, 1);
  assert.equal(route(tree(github), 'wire/x', 'main', ['.agents/.kaal/config/other.conf']).status, 1);
});

test('guard: a first config does not ride wire/x into a collector', () => {
  assert.equal(route(tree(github), 'wire/x', 'kaal/x', first).status, 1);
});

test('guard (CPO): a first config in a folder an ancestor config governs is judged by that ancestor, not exempt', () => {
  const root = tree({ ...github, '.agents/.kaal/config/release.conf': 'any -> integrating/* -> main\n' });
  const sub = ['.agents/sub/.kaal/config/release.conf'];
  assert.equal(route(root, 'wire/x', 'main', sub).status, 1);
  assert.equal(route(root, 'integrating/x', 'main', sub).status, 0);
});
