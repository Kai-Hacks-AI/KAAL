/*---
id: P1
guid: 270e56b4-acfd-481f-826c-2c715dd03170
verifies: [af4a1470-50ea-4cbb-8f22-44ad08e7dd06, f11abba6-d6f5-4f30-8e50-87a312c81a9d]
---*/
// every gap links by guid a Case that resolves it
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p1, standard, target } from './conformance.ts';

test('P1: every gap links by guid a Case that resolves it', () => {
  assert.ok(existsSync(standard), 'the planning standard exists: 13-source/skill/references/plan.md');
  assert.deepEqual(p1(), [], `${target} conforms`);
});
