/*---
id: T-G7a
guid: 23d09bb5-6efe-48f3-a0cb-bd1cf0b83a22
verifies: [d0625e11-ad78-40a2-95cc-e66e4e7522b6]
---*/
// Pass criterion: Neither the report nor any nested field is a verdict (no verdict, met, pass or status key).
// Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass, fail } from './support.ts';

function keys(value: any): string[] {
  return value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => [k, ...keys(v)]) : [];
}
test('the report carries no verdict', () => {
  const r = observe(fail);
  assert.ok(r, 'a report is printed');
  assert.deepEqual(keys(r).filter((k) => ['verdict', 'met', 'pass', 'status'].includes(k)), []);
});
