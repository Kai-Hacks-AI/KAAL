/*---
id: T-REQ2
guid: 12937d92-4728-4d05-a629-f74aa148af87
verifies: [9268e1cb-dacb-4951-8b7f-9230eade46cb]
---*/
// Pass criterion: A passing test is GREEN, a failed assertion RED; a thrown error, skip and todo are UNKNOWN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observe, pass, fail, thrown, skipped, todo } from './support.ts';

test('outcomes are GREEN, RED or UNKNOWN', () => {
  const actual = (s: string) => observe(s)?.tests?.[0]?.actual;
  assert.equal(actual(pass), 'GREEN');
  assert.equal(actual(fail), 'RED');
  for (const s of [thrown, skipped, todo]) assert.equal(actual(s), 'UNKNOWN');
});
