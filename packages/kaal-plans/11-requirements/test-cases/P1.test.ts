/*---
id: P1
guid: 270e56b4-acfd-481f-826c-2c715dd03170
verifies: [af4a1470-50ea-4cbb-8f22-44ad08e7dd06]
---*/
// every gap links by guid a Case that resolves it
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { has, p1, target } from './conformance.ts';

test('P1: every gap links by guid a Case that resolves it', { skip: has('gap') ? false : 'nothing to check: UNKNOWN' }, () => {
  assert.deepEqual(p1(), [], `${target} conforms`);
});
