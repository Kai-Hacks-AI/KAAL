/*---
id: T-NFR1
guid: 23d09bb5-6efe-48f3-a0cb-bd1cf0b83a22
verifies: [8532298c-9aa3-48e8-8fe3-dac022a9ae17]
---*/
// Pass criterion: Neither the report nor any nested field is a verdict (no verdict, met, pass or status key).
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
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
