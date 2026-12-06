/*---
id: TC12
guid: 941ea83f-56ba-4629-97c4-9b9f2a703a12
verifies: [6dc72916-f18a-4cd0-b9b9-acba62eaae5b]
---*/
// Change Case of CHG3: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from '../../../11-requirements/fixtures-tag/run.ts';

test('TC12 verifies GAP3: kaal-hosts answers help', async () => {
  const r = await run(['help']);
  assert.equal(r.status, 0, r.stderr);
});
