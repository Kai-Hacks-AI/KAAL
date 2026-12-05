/*---
id: TC22
guid: b7387670-af20-4f96-8866-acfc9b011703
verifies: [9e5a5d5b-9f4c-411a-8318-704a08613552]
---*/
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

test('TC22 verifies CHG8/GAP1: Ship delivers exactly the Pack bytes only with a matching authorization', context => {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick('ship-source');
  const packed = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const destination = join(work, 'destination');
  mkdirSync(destination);

  const refused = command('ship', picked.handoff, '--destination', destination);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /authorization/i);
  assert.deepEqual(readdirSync(destination), [], 'the destination stays empty without an authorization');

  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: packed.name, version: packed.version, integrity: packed.tarballIntegrity, destination }));
  const delivered = command('ship', picked.handoff, '--destination', destination, '--authorization', authorization);
  assert.equal(delivered.status, 0, delivered.stderr);
  const [file] = readdirSync(destination).filter(name => name.endsWith('.tgz'));
  assert.ok(file && existsSync(join(destination, file)), 'the destination holds the artifact');
  assert.deepEqual(readFileSync(join(destination, file)), readFileSync(packed.tarball));
});
