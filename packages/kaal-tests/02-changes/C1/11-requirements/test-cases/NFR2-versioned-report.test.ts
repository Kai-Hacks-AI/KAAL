/*---
id: T-NFR2
guid: c2a04fd0-15c3-4bfc-b9fc-d955cbd987e1
verifies: [5e3eb509-d624-421b-b532-c02e6b8bb2e7]
---*/
// Pass criterion: The report carries schema 'kaal-tests/report@<n>' and exactly the pinned top-level fields.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass } from './support.ts';

test('the report shape is versioned and pinned', () => {
  const r = observe(pass);
  assert.match(r?.schema, /^kaal-tests\/report@\d+$/);
  assert.deepEqual(Object.keys(r).sort(), ['counts', 'execution', 'schema', 'tests']);
});
