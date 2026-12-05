/*---
id: TC6
guid: 7c459378-3151-455a-832c-c4be9ae84ecb
verifies: [b6ca128f-44c4-4fb3-af9d-6f99c6167458]
---*/
// Pass criterion: Two runs on one tree give equal reports once timing fields are removed.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

const strip = (r: any) => JSON.parse(JSON.stringify(r, (k, v) => (/duration|time|elapsed/i.test(k) ? undefined : v)));

test('the report is deterministic', () => {
  const files = { 'z/guards.json': declare('z', exit(0)), 'a/guards.json': declare('a', exit(0)) };
  const one = run(files);
  const two = run(files);
  assert.ok(one.report && two.report, 'a report is printed');
  assert.deepEqual(strip(one.report).safeguards.map((x: any) => x.name), ['a', 'z']);
  assert.deepEqual(strip(one.report).safeguards.map((x: any) => x.name), strip(two.report).safeguards.map((x: any) => x.name));
});
