/*---
id: TC107
guid: d8bfda11-b3e5-4df6-bf4f-a152088fe9e0
verifies: [5ff1ab50-e6c6-4aae-819d-e8e4b6646d6c]
---*/
// Target Case, RED until the DO delivers `kaal-controls help`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnHelp } from './support.ts';

test('REQ7: the mandatory help', () => {
  const r = spawnHelp();
  assert.equal(r.status, 0);
  assert.match(r.stdout, /check/);
  for (const code of ['0', '1', '2', '3']) assert.match(r.stdout, new RegExp(`\\b${code}\\b`));
});
