/*---
id: TC16
guid: 71f85f3c-ef11-4a8c-9eda-1cacf4905c35
verifies: [109cca55-6957-4498-9220-153eb4e0a075]
---*/
// Permanent requirement Case: the package ships its command inside the Skill (source, bin, files), and the built Skill folder alone, with its bundled dependency already inside as built, runs the command from another working directory. Reaches no other capability.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('the command is part of the Skill', () => {
  assert.equal(manifest.bin['kaal-releases'], 'skills/kaal-releases/scripts/kaal-releases.js');
  assert.ok(existsSync(join(pkg, '13-source', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.ts')), 'the source is in the Skill scripts');
  assert.ok(!manifest.files.includes('dist/'), 'files ships no dist/');
});

test('the built Skill alone runs its command from the shipped location', () => {
  const work = mkdtempSync(join(tmpdir(), 'skill-build-'));
  cpSync(pkg, work, { recursive: true, filter: (src) => !/[\\/](node_modules|dist)([\\/]|$)/.test(src.slice(pkg.length)) });
  const run = (args: string[]) => spawnSync('npm', args, { cwd: work, encoding: 'utf8', shell: process.platform === 'win32' });
  assert.equal(run(['ci', '--ignore-scripts']).status, 0, 'clean install');
  const build = run(['run', 'build']);
  assert.equal(build.status, 0, build.stdout + build.stderr);
  // Only the built Skill folder, as built, in an otherwise empty place: its dependency must already be inside it.
  const place = mkdtempSync(join(tmpdir(), 'skill-alone-'));
  const skill = join(place, 'skills', 'kaal-releases');
  mkdirSync(skill, { recursive: true });
  cpSync(join(work, 'dist', 'skills', 'kaal-releases'), skill, { recursive: true });
  const command = join(skill, 'scripts', 'kaal-releases.js');
  assert.ok(existsSync(command), 'the command is in the Skill');
  const elsewhere = mkdtempSync(join(tmpdir(), 'cwd-'));
  const help = spawnSync('node', [command, 'help'], { cwd: elsewhere, encoding: 'utf8' });
  assert.equal(help.status, 0, help.stderr);
  const unknown = spawnSync('node', [command, 'route', '--root', elsewhere, '--from', 'any', '--into', 'main'], { cwd: elsewhere, encoding: 'utf8' });
  assert.equal(unknown.status, 2, 'a delivery with no path is UNKNOWN, never a pass');
  assert.match(unknown.stdout, /kaal-shares\/result@1/);
});
