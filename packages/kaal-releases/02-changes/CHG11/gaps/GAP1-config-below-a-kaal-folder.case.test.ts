/*---
id: TC28
guid: 60a3096d-8aa6-424c-9b95-ac741c5cbf0f
verifies: [3856808f-40fb-497d-8e99-e4c055085380]
---*/
// Change Case of CHG11 (dies with the Change): a config below a `.kaal` folder (the ACT folder of a capability) is discovered and governs its paths; guards keep another capability's ACT path refused, never follow a symlinked folder, and name a symlink on a config location. Runs the built command. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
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
const route = (root: string, from: string, into: string, paths: string[]) => {
  const r = spawnSync('node', [cli, 'route', '--root', root, '--from', from, '--into', into, ...paths], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined };
};
const routes = 'any -> kaal/releases/* -> main\nmain -> kaal/*/*\n';
const pkgConf = 'packages/kaal-releases/.kaal/config/release.conf';
const actConf = '.kaal/changes/releases/.kaal/config/release.conf';
const act = '.kaal/changes/releases/26/12/12/01/act.md';
const pkgPath = 'packages/kaal-releases/x.md';

test('a pull request into the collector carries a package path and its ACT file', () => {
  const r = route(tree({ [pkgConf]: routes, [actConf]: routes }), 'feature/x', 'kaal/releases/x', [pkgPath, act]);
  assert.equal(r.status, 0, JSON.stringify(r.result));
  assert.equal(r.result.detail.paths.find((p: { path: string }) => p.path === act).config, actConf);
});

test('guard: the ACT path of another capability is not governed by it and stays refused', () => {
  const r = route(tree({ [pkgConf]: routes, [actConf]: routes }), 'feature/x', 'kaal/releases/x', [pkgPath, '.kaal/changes/tests/26/12/12/01/act.md']);
  assert.equal(r.status, 1);
});

test('guard: a symlinked folder is never followed, so the config behind it is not read', () => {
  const root = tree({ [pkgConf]: routes, 'elsewhere/releases/.kaal/config/release.conf': routes });
  mkdirSync(join(root, '.kaal'), { recursive: true });
  symlinkSync(join(root, 'elsewhere'), join(root, '.kaal', 'changes'));
  assert.equal(route(root, 'feature/x', 'kaal/releases/x', [pkgPath, act]).status, 1);
});

test('a symlink on a config location below a .kaal folder is UNKNOWN, naming it', () => {
  const root = tree({ [pkgConf]: routes, 'real/release.conf': routes });
  mkdirSync(join(root, '.kaal/changes/releases/.kaal/config'), { recursive: true });
  symlinkSync(join(root, 'real/release.conf'), join(root, actConf));
  const r = route(root, 'feature/x', 'kaal/releases/x', [pkgPath, act]);
  assert.equal(r.status, 2);
  assert.match(JSON.stringify(r.result.diagnostics), /\.kaal\/changes\/releases\/\.kaal\/config\/release\.conf/);
});
