/*---
id: TC623
guid: 5ed467ef-7a1d-42e9-bdca-066886dfbb03
verifies: [4d0ba9cd-ff62-45cd-aa49-682d115df4ab]
---*/
// Change Test Case of CHG40: it dies with the Change. Real Git decides, in a temporary repository that carries the repository's own .gitignore.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const git = (cwd: string, ...a: string[]) => spawnSync('git', a, { cwd, encoding: 'utf8' });

const scratch = () => {
  const dir = mkdtempSync(join(tmpdir(), 'chg40-'));
  git(dir, 'init', '-q');
  copyFileSync(join(repo, '.gitignore'), join(dir, '.gitignore'));
  mkdirSync(join(dir, 'packages/kaal-x/src'), { recursive: true });
  writeFileSync(join(dir, 'packages/kaal-x/src/a.ts'), 'export {};\n');
  return dir;
};

test('GAP1: a node_modules directory is ignored, at the top and in a nested package', () => {
  const dir = scratch();
  for (const at of ['node_modules', 'packages/kaal-x/node_modules']) { mkdirSync(join(dir, at, 'dep'), { recursive: true }); writeFileSync(join(dir, at, 'dep/i.js'), ''); }
  git(dir, 'add', '-A');
  assert.equal(git(dir, 'ls-files').stdout.split('\n').filter((f) => f.includes('node_modules')).length, 0);
});

test('GAP1: a node_modules symlink is ignored too, at the top and in a nested package', () => {
  const dir = scratch();
  const target = mkdtempSync(join(tmpdir(), 'chg40-target-'));
  symlinkSync(target, join(dir, 'node_modules'));
  symlinkSync(target, join(dir, 'packages/kaal-x/node_modules'));
  git(dir, 'add', '-A');
  assert.deepEqual(git(dir, 'ls-files').stdout.split('\n').filter((f) => f.includes('node_modules')), [], 'no node_modules path is staged');
  assert.equal(git(dir, 'check-ignore', 'packages/kaal-x/node_modules').status, 0, 'the nested symlink is ignored');
});

test('GAP1: the sources next to it are still tracked', () => {
  const dir = scratch();
  git(dir, 'add', '-A');
  assert.ok(git(dir, 'ls-files').stdout.split('\n').includes('packages/kaal-x/src/a.ts'));
});
