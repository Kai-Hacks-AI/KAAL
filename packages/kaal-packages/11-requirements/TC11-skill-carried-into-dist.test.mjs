/*---
id: TC11
guid: b34e788c-40f0-43c5-9653-b95628872b28
verifies: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---*/
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, run, skillFiles, skillTarget } from './fixtures/pick-pack.mjs';
import { setup } from './fixtures/source.mjs';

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
  assert.equal(paths.some(path => path.startsWith('skills/demo/') && !skillFiles.includes(path)), false, 'no other file is created in the Skill');
  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const listing = run('tar', ['-tzf', packed.tarball], work);
  assert.equal(listing.status, 0, listing.stderr);
  for (const path of skillFiles) assert.ok(listing.stdout.split('\n').includes(`package/${path}`), `${path} is in the tarball`);
});

test('TC11 verifies REQ10: a built Skill works after it is placed on its own', context => {
  const { work, command, toolTarball } = setup(context);
  const picked = command('pick', skillTarget(work, 'placed-skill'));
  assert.equal(picked.status, 0, picked.stderr || picked.stdout);
  const receipt = JSON.parse(picked.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  const unpacked = mkdtempSync(join(tmpdir(), 'kaal-skill-unpacked-'));
  context.after(() => rmSync(unpacked, { recursive: true, force: true }));
  const extracted = run('tar', ['-xzf', packed.tarball, '-C', unpacked], work);
  assert.equal(extracted.status, 0, extracted.stderr);
  const placement = mkdtempSync(join(tmpdir(), 'kaal-skill-placement-'));
  context.after(() => rmSync(placement, { recursive: true, force: true }));
  const placed = join(placement, 'agent-skills', 'demo');
  mkdirSync(join(placement, 'agent-skills'));
  cpSync(join(unpacked, 'package', 'skills', 'demo'), placed, { recursive: true });
  const ran = run(process.execPath, [join(placed, 'scripts', 'run.js')], placement);
  assert.equal(ran.status, 0, ran.stderr);
  assert.equal(ran.stdout.trim(), 'skill says: hello from the asset');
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
