/*---
id: T1
guid: 8e7f1e64-f4cd-4466-a794-1a83a5138a52
verifies: [c5a4808e-baf6-47ce-91ee-791f5d191749]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const packagesRoot = fileURLToPath(new URL('../../kaal-packages/', import.meta.url));
const fixture = fileURLToPath(new URL('./fixtures/skill-package/', import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', shell: command === 'npm.cmd' });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

function pack(source: string, work: string): string {
  const [info] = JSON.parse(run(npm, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work], source));
  return join(work, info.filename);
}

test('T1 verifies REQ1: an offline-installed BOOTS deploys a Skill and registers discovery once', context => {
  // BOOTS ships what PACKAGES builds: install the PACKAGES tool from its tarball, then Pick and Pack through its CLI.
  const work = mkdtempSync(join(tmpdir(), 'kaal-boots-case-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const packagesSource = join(work, 'packages-source');
  cpSync(packagesRoot, packagesSource, { recursive: true, filter: (path: string) => basename(path) !== 'node_modules' });
  run(npm, ['ci', '--ignore-scripts', '--workspaces=false', '--no-audit', '--no-fund'], packagesSource);
  const toolTarball = pack(packagesSource, work);
  const tool = join(work, 'tool');
  mkdirSync(tool);
  run(npm, ['install', '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', '--cache', join(work, 'tool-cache'), toolTarball], tool);
  const cli = join(tool, 'node_modules', '@kaihacksai', 'kaal-packages', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.mjs');
  const picked = JSON.parse(run(process.execPath, [cli, 'pick', packageRoot], work));
  context.after(() => rmSync(dirname(picked.handoff), { recursive: true, force: true }));
  const packed = JSON.parse(run(process.execPath, [cli, 'pack', picked.handoff, '--tool-tarball', toolTarball], work));
  const archives = [packed.tarball, pack(fixture, work)];
  const consumer = join(work, 'consumer');
  mkdirSync(consumer);
  run(npm, ['install', '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', '--cache', join(work, 'cache'), ...archives], consumer);
  const installedFixture = join(consumer, 'node_modules', '@boots-fixture', 'workspace-greeting');
  const installedManifest = JSON.parse(readFileSync(join(installedFixture, 'package.json'), 'utf8'));
  assert.equal(installedManifest.bin, undefined);
  assert.equal(installedManifest.scripts, undefined);

  const instructions = join(consumer, 'agent config', 'AGENTS.md');
  mkdirSync(dirname(instructions));
  const original = '# Consumer instructions\n\nUse the available Skills.\n';
  writeFileSync(instructions, original);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bootManifest = JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8'));
  for (const absent of ['13-source', '11-requirements', 'node_modules/typescript']) assert.equal(existsSync(join(bootRoot, absent)), false);
  const command = [join(bootRoot, bootManifest.bin.kaal), 'install', installedManifest.name, 'workspace-greeting',
    '--skills-dir', '.agent skills', '--instructions', 'agent config/AGENTS.md'];
  assert.equal(run(process.execPath, command, consumer), join('.agent skills', 'workspace-greeting', 'SKILL.md'));
  const registered = readFileSync(instructions, 'utf8');
  assert.equal(run(process.execPath, command, consumer), join('.agent skills', 'workspace-greeting', 'SKILL.md'));
  assert.equal(readFileSync(instructions, 'utf8'), registered);
  assert.ok(registered.startsWith(original));

  // Begin discovery at the consumer instructions after removing the fixture dependency.
  rmSync(installedFixture, { recursive: true });
  const links = [...readFileSync(instructions, 'utf8').matchAll(/\]\(<([^>]+\/SKILL\.md)>\)/g)];
  assert.equal(links.length, 1);
  const discovered = resolve(dirname(instructions), links[0][1]);
  assert.equal(discovered, join(consumer, '.agent skills', 'workspace-greeting', 'SKILL.md'));
  const skill = readFileSync(discovered, 'utf8');
  const commandFromSkill = skill.match(/`node (scripts\/[a-z-]+\.mjs)`/);
  assert.ok(commandFromSkill, 'The discovered Skill must supply a runnable command.');
  assert.equal(run(process.execPath, [commandFromSkill[1]], dirname(discovered)), 'hello from the installed fixture');
});
