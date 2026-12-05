/*---
id: TC207
guid: f3099dde-4270-4909-bb69-655c1e8a7291
verifies: [c562e547-848f-49d2-b90f-1977f150371d]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { help } from './support.ts';

test('GAP7 is closed', () => {
  const r = help();
  assert.equal(r.status, 0);
  assert.match(r.stdout, /check/);
});
