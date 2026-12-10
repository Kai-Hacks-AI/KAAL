/*---
id: TC1
guid: 8e7f1e64-f4cd-4466-a794-1a83a5138a52
verifies: [c5a4808e-baf6-47ce-91ee-791f5d191749]
---*/
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildBoots, install, pack, run } from './fixtures/boots-build.ts';

const fixture = fileURLToPath(new URL('./fixtures/skill-package/', import.meta.url));

test('TC1 verifies REQ1: an offline-installed BOOTS deploys a Skill and registers discovery once', context => {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball, pack(fixture, work)]);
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
  // The result is the SHARES result line (REQ9); the written path is carried in its detail.
  const installedPath = () => JSON.parse(run(process.execPath, command, consumer)).detail.path;
  assert.equal(installedPath(), join('.agent skills', 'workspace-greeting', 'SKILL.md'));
  const registered = readFileSync(instructions, 'utf8');
  assert.equal(installedPath(), join('.agent skills', 'workspace-greeting', 'SKILL.md'));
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
