/*---
id: TC52
guid: caf407eb-ee08-4a2c-b556-551c356635f5
verifies: [b58d7dd2-8100-46f3-9eed-9de2c008bc2a]
---*/
import assert from 'node:assert/strict';
import { renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { json, output } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

test('TC52 verifies CHG22/GAP2: Pack refuses a receipt without a layout and names the reason, and packs a dist receipt', context => {
  const { command, toolTarball, pick } = setup(context);
  const current = pick('current');
  const prior = pick('prior');
  const { layout, ...priorFormat } = json(prior.handoff);
  assert.equal(layout, 'dist');
  renameSync(prior.dist, join(dirname(prior.handoff), 'content'));
  writeFileSync(prior.handoff, JSON.stringify(priorFormat));
  const refused = command('pack', prior.handoff);
  assert.notEqual(refused.status, 0, 'a receipt without a layout is refused');
  assert.match(refused.stderr, /layout|prior receipt format/i, 'the refusal names the reason');
  const packed = output(command('pack', current.handoff, '--tool-tarball', toolTarball));
  assert.equal(packed.contentIntegrity, current.contentIntegrity, 'a dist receipt packs as before');
});
