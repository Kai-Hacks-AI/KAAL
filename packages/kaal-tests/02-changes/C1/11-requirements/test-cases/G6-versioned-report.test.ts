/*---
id: T-G6
guid: c2a04fd0-15c3-4bfc-b9fc-d955cbd987e1
verifies: [6dbfb69b-33bc-4707-9e66-78dc34d1dfb6]
---*/
// Pass criterion: The report carries schema 'kaal-tests/report@<n>' and exactly the pinned top-level fields.
// Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass } from './support.ts';

test('the report shape is versioned and pinned', () => {
  const r = observe(pass);
  assert.match(r?.schema, /^kaal-tests\/report@\d+$/);
  assert.deepEqual(Object.keys(r).sort(), ['counts', 'execution', 'schema', 'tests']);
});
