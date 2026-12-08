/*---
id: TC21
guid: 4d0bf7f6-8fdd-4e6b-b101-d7be8632c235
verifies: [04fc2d5b-0a1e-4e3f-87ef-6be17e45916c]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

test('TC21 verifies GAP1: Pack carries the identity of the Pick it packed unchanged', context => {
  const { toolTarball, command, pick } = setup(context);
  const picked = pick('identity-pack');
  assert.ok(picked.identity?.digest, 'Pick reports an identity');
  const packed = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  assert.deepEqual(packed.identity, picked.identity);
});
