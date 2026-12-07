/*---
id: TC8
guid: 20930389-947e-4937-98dc-d9589932b6aa
verifies: [e5885418-5f78-4208-b87d-fcf326463e9d]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, skillDir, lastResult } from '../support.mjs';

test('GAP1: result line and exit 3 for errors', () => {
  const ok = run(['verify', skillDir('valid')]);
  assert.equal(lastResult(ok.stdout)?.schema, 'kaal-shares/result@1');
  assert.equal(run(['verify']).status, 3);
});
