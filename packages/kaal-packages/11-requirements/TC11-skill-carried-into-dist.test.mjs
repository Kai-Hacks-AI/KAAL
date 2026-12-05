/*---
id: TC11
guid: b34e788c-40f0-43c5-9653-b95628872b28
verifies: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---*/
import assert from 'node:assert/strict';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, run, setup, skillFiles, skillTarget } from './test-cases/fixtures/pick-pack.mjs';

test('TC11 verifies REQ10: a declared build carries a Skill into dist and the tarball', context => {
  const { work, command, toolTarball } = setup(context);
  const source = skillTarget(work, 'with-skill');
  const picked = command('pick', source);
  assert.equal(picked.status, 0, picked.stderr || picked.stdout);
  const receipt = JSON.parse(picked.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  const paths = receipt.files.map(file => file.path);
  for (const path of skillFiles) assert.ok(paths.includes(path), `${path} is in the receipt`);
  assert.equal(paths.some(path => /(?<!\.d)\.ts$/.test(path)), false);
  assert.equal(readFileSync(join(receipt.dist, 'skills/demo/data.json'), 'utf8'), '{"case":"data"}\n');
  assert.match(readFileSync(join(receipt.dist, 'skills/demo/SKILL.md'), 'utf8'), /^---\nname: demo/);
  const ran = run(process.execPath, [join(receipt.dist, 'skills/demo/scripts/run.js')]);
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), 'skill script ran');
  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const listing = run('tar', ['-tzf', packed.tarball], work);
  assert.equal(listing.status, 0, listing.stderr);
  for (const path of skillFiles) assert.ok(listing.stdout.split('\n').includes(`package/${path}`), `${path} is in the tarball`);
});

test('TC11 verifies REQ10: a missing Skill source or a bad Skill name yields no successful receipt', context => {
  const { work, command } = setup(context);
  const refused = (result, reason) => {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, reason);
    assert.doesNotMatch(result.stdout, /"handoff"/);
  };
  refused(command('pick', skillTarget(work, 'no-source', { source: '13-source/absent' })), /skill/i);
  refused(command('pick', skillTarget(work, 'bad-name', { skill: '../escape' })), /skill/i);
});
