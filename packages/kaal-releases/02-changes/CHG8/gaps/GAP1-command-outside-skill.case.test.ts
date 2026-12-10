/*---
id: TC15
guid: db001c8c-316d-4df2-9ae7-5fc115c28fae
verifies: [99faf7d3-5d3e-4169-9b81-7d1ce27f25dc]
---*/
// Change Case of CHG8 (dies with the Change): the command's source sits in the Skill's scripts, bin names the shipped path under skills/kaal-releases/scripts/, files ships no dist/, and the built Skill alone (its folder plus the bundled SHARES dependency inside it) runs the command from that location. Reaches no other capability. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('the command is part of the Skill', () => {
  assert.equal(manifest.bin['kaal-releases'], 'skills/kaal-releases/scripts/kaal-releases.js');
  assert.ok(existsSync(join(pkg, '13-source', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.ts')), 'the source is in the Skill scripts');
  assert.ok(!existsSync(join(pkg, '13-source', 'kaal-releases.ts')), 'no copy outside the Skill');
  assert.ok(!manifest.files.includes('dist/'), 'files ships no dist/');
});

test('the built Skill alone runs its command from the shipped location', () => {
  const work = mkdtempSync(join(tmpdir(), 'skill-build-'));
  cpSync(pkg, work, { recursive: true, filter: (src) => !/[\\/](node_modules|dist)([\\/]|$)/.test(src.slice(pkg.length)) });
  const run = (args: string[]) => spawnSync('npm', args, { cwd: work, encoding: 'utf8', shell: process.platform === 'win32' });
  assert.equal(run(['ci', '--ignore-scripts']).status, 0, 'clean install');
  const build = run(['run', 'build']);
  assert.equal(build.status, 0, build.stdout + build.stderr);
  // Only the built Skill folder, with the bundled dependency inside it, in an otherwise empty place.
  const place = mkdtempSync(join(tmpdir(), 'skill-alone-'));
  const skill = join(place, 'skills', 'kaal-releases');
  mkdirSync(skill, { recursive: true });
  cpSync(join(work, 'dist', 'skills', 'kaal-releases'), skill, { recursive: true });
  cpSync(join(work, 'node_modules', '@kaihacksai', 'kaal-shares'), join(skill, 'node_modules', '@kaihacksai', 'kaal-shares'), { recursive: true });
  const command = join(skill, 'scripts', 'kaal-releases.js');
  assert.ok(existsSync(command), 'the command is in the Skill');
  const elsewhere = mkdtempSync(join(tmpdir(), 'cwd-'));
  const help = spawnSync('node', [command, 'help'], { cwd: elsewhere, encoding: 'utf8' });
  assert.equal(help.status, 0, help.stderr);
  const unknown = spawnSync('node', [command, 'route'], { cwd: elsewhere, encoding: 'utf8' });
  assert.equal(unknown.status, 2, 'a missing argument is UNKNOWN, never a pass');
  assert.match(unknown.stdout, /kaal-shares\/result@1/);
});
