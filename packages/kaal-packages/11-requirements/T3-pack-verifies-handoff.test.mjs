/*---
id: TC3
guid: 93ae22fa-8c24-4015-b101-1cecdb6839af
verifies: [b30cb57f-81a1-46e7-b5ae-d84acac82bd5]
---*/
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/pick-pack.mjs';

test('TC3 verifies REQ3: reject missing receipts and changed dist files', context => {
  const { command, toolTarball, pick } = setup(context);
  const receipt = pick('source');
  const missing = command('pack', receipt.handoff + '.missing', '--tool-tarball', toolTarball);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /pick\.json\.missing/);
  writeFileSync(join(receipt.dist, 'index.js'), 'changed\n');
  const changed = command('pack', receipt.handoff, '--tool-tarball', toolTarball);
  assert.notEqual(changed.status, 0);
  assert.match(changed.stderr, /Selected content changed after Pick/);
  assert.deepEqual(readdirSync(dirname(receipt.handoff)).filter(path => path.endsWith('.tgz')), []);
});
