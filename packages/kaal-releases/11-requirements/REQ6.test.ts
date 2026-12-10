/*---
id: TC12
guid: 83ef7b50-ca5c-4fc3-83c3-1909b9e25d78
verifies: [a32407ec-1a52-432a-baa1-2229d7d5daa5]
---*/
// Permanent requirement Case: in a clean copy of the package (no node_modules, no dist) `npm ci --ignore-scripts && npm run build` exits 0 and produces the built command and the built Skill. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');

test('a clean checkout installs and builds the command and the Skill', () => {
  const work = mkdtempSync(join(tmpdir(), 'build-'));
  cpSync(pkg, work, { recursive: true, filter: (src) => !/[\\/](node_modules|dist)([\\/]|$)/.test(src.slice(pkg.length)) });
  const run = (args: string[]) => spawnSync('npm', args, { cwd: work, encoding: 'utf8', shell: process.platform === 'win32' });
  const ci = run(['ci', '--ignore-scripts']);
  assert.equal(ci.status, 0, ci.stderr);
  const build = run(['run', 'build']);
  assert.equal(build.status, 0, build.stdout + build.stderr);
  assert.ok(existsSync(join(work, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js')), 'the built command');
  assert.ok(existsSync(join(work, 'dist', 'skills', 'kaal-releases', 'SKILL.md')), 'the built Skill');
});
