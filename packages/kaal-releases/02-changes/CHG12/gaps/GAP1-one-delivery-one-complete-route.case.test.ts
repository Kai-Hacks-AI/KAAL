/*---
id: TC31
guid: e07d03e6-d7ad-46f2-8655-128aea92e9c8
verifies: [772828e8-4fdf-4578-9fc4-686eb59d5217]
---*/
// Change Case of CHG12 (dies with the Change): paths with different complete routes cannot travel in one delivery even where the hop coincides; identical routes, ungoverned paths and a SYNC still pass. Runs the built command. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const tree = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'envelope-'));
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
const conf = (folder: string) => `${folder}/.kaal/config/release.conf`;
const short = 'any -> wire/* -> main\n';
const long = 'any -> integrating/* -> wire/* -> main\n';

test('different complete routes cannot travel together, although the hop wire/x -> main fits both', () => {
  const root = tree({ [conf('a')]: short, [conf('b')]: long });
  assert.equal(route(root, 'wire/x', 'main', ['a/f.md']).status, 0);
  assert.equal(route(root, 'wire/x', 'main', ['b/f.md']).status, 0);
  const r = route(root, 'wire/x', 'main', ['a/f.md', 'b/f.md']);
  assert.equal(r.status, 1, JSON.stringify(r.result));
  assert.match(JSON.stringify(r.result.diagnostics), /DELIVERY_MIXED_ROUTES/);
});

test('guard: identical complete routes in two folders travel together', () => {
  assert.equal(route(tree({ [conf('a')]: short, [conf('b')]: short }), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 0);
});

test('guard: an ungoverned path rides with a governed one on a step it does not reserve', () => {
  assert.equal(route(tree({ [conf('a')]: 'any -> main\n' }), 'feature/x', 'main', ['a/f.md', 'u/f.md']).status, 0);
});

test('guard: a SYNC is a separate operation: the same two folders still pass as a SYNC', () => {
  const sync = 'main -> kaal/*\n';
  const root = tree({ [conf('a')]: short + sync, [conf('b')]: long + sync });
  assert.equal(route(root, 'main', 'kaal/x', ['a/f.md', 'b/f.md'], true).status, 0);
});

test('guard (CPO): equivalent route sets listed in a different line order are the same complete route; a different step order is not', () => {
  const a = 'any -> wire/* -> main\nmain -> kaal/*\n', b = 'main -> kaal/*\nany -> wire/* -> main\n';
  assert.equal(route(tree({ [conf('a')]: a, [conf('b')]: b }), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 0);
  const c = 'any -> integrating/* -> wire/* -> main\n', d = 'any -> wire/* -> integrating/* -> main\n';
  assert.equal(route(tree({ [conf('c')]: c, [conf('d')]: d }), 'wire/x', 'main', ['c/f.md', 'd/f.md']).status, 1);
});

test('guard (CPO): a repeated route line is the same set, so the same complete route', () => {
  const once = 'any -> wire/* -> main\n', twice = 'any -> wire/* -> main\nany -> wire/* -> main\n';
  assert.equal(route(tree({ [conf('a')]: once, [conf('b')]: twice }), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 0);
});
