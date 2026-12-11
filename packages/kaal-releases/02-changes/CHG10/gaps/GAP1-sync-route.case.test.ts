/*---
id: TC20
guid: c0bc0066-0fff-43db-a3af-0ea4a5f23a53
verifies: [d07367a5-43dc-4e73-bac3-53e7ac3fc58a]
---*/
// Change Case of CHG10 (dies with the Change): a config with a shipping route and a SYNC route (main -> kaal/**) is read and judged; the SYNC hop fits, other hops into a collector stay refused, the destination of a SYNC route is not reserved. Runs the built command. Green since the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');
const main = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'sync-route-'));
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
const conf = '.github/.kaal/config/release.conf';
const both = 'any -> wire/* -> main\nmain -> kaal/**\n';

test('the SYNC hop fits, the shipping hop still fits', () => {
  const root = main({ [conf]: both });
  assert.equal(route(root, 'main', 'kaal/x', ['.github/workflows/a.yml']).status, 0);
  assert.equal(route(root, 'wire/x', 'main', ['.github/workflows/a.yml']).status, 0);
});

test('a governed path still cannot go into a collector from another branch', () => {
  const r = route(main({ [conf]: both }), 'any-branch', 'kaal/x', ['.github/workflows/a.yml']);
  assert.equal(r.status, 1);
  assert.equal(r.result.outcome, 'FAIL');
});

test('the SYNC destination is not reserved: an ungoverned path may still ride into a collector', () => {
  assert.equal(route(main({ [conf]: both }), 'feature/x', 'kaal/x', ['packages/p/file.ts']).status, 0);
});

test('the SYNC line alone is a valid config; a route that is neither shipping nor SYNC is UNKNOWN', () => {
  assert.equal(route(main({ [conf]: 'main -> kaal/**\n' }), 'main', 'kaal/x', ['.github/a.yml']).status, 0);
  assert.equal(route(main({ [conf]: 'any -> kaal/** -> wire/*\n' }), 'any', 'kaal/x', ['.github/a.yml']).status, 2);
});

test('a nested config that drops the ancestor SYNC route is UNKNOWN', () => {
  const root = main({ [conf]: both, '.github/workflows/.kaal/config/release.conf': 'any -> wire/* -> main\n' });
  assert.equal(route(root, 'main', 'kaal/x', ['.github/workflows/a.yml']).status, 2);
});

test('a nested config may not add a route more permissive than its ancestor', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\n', '.github/workflows/.kaal/config/release.conf': 'any -> wire/* -> main\nany -> main\n' });
  assert.equal(route(root, 'wire/x', 'main', ['.github/workflows/a.yml']).status, 2);
});
