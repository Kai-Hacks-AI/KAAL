/*---
id: TC11
guid: 4b132d41-6bf5-419e-b586-757fc32789dc
verifies: [bec8f937-51c4-4300-a078-fdc17c73e803]
---*/
// Change Case of CHG6 (dies with the Change): in a clean copy of the package (no node_modules, no dist) `npm ci --ignore-scripts && npm run build` exits 0 and produces dist/kaal-releases.js and the built Skill dist/skills/kaal-releases/SKILL.md. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('a clean checkout installs and builds', () => {
  const work = mkdtempSync(join(tmpdir(), 'build-'));
  cpSync(pkg, work, { recursive: true, filter: (src) => !/[\\/](node_modules|dist)([\\/]|$)/.test(src.slice(pkg.length)) });
  const run = (cmd: string[]) => spawnSync('npm', cmd, { cwd: work, encoding: 'utf8', shell: process.platform === 'win32' });
  const ci = run(['ci', '--ignore-scripts']);
  assert.equal(ci.status, 0, ci.stderr);
  const build = run(['run', 'build']);
  assert.equal(build.status, 0, build.stdout + build.stderr);
  assert.ok(existsSync(join(work, 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js')));
  assert.ok(existsSync(join(work, 'dist', 'skills', 'kaal-releases', 'SKILL.md')), 'the built Skill');
});
