/*---
id: TC7
guid: bb30f41f-9cf2-45e2-9523-c481e7142440
verifies: [ecaa91bb-72e2-4fc9-a7b5-b99a1e845da2]
---*/
import assert from 'node:assert/strict';
import { renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { json } from './fixtures/pick-pack.mjs';
import { setup } from './fixtures/source.mjs';

test('TC7 verifies REQ6: Pack refuses a receipt in the prior format and names the reason', context => {
  const { command, pick } = setup(context);
  const legacy = pick('legacy');
  const { layout, ...priorFormat } = json(legacy.handoff);
  assert.equal(layout, 'dist');
  renameSync(legacy.dist, join(dirname(legacy.handoff), 'content'));
  writeFileSync(legacy.handoff, JSON.stringify(priorFormat));
  const refused = command('pack', legacy.handoff);
  assert.notEqual(refused.status, 0, 'a receipt without a layout is refused');
  assert.match(refused.stderr, /layout|prior receipt format/i, 'the refusal names the reason');
});
