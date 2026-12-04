/*---
id: P3
guid: 52a1271e-e229-41c0-967b-21654bbbd211
verifies: [e64485ba-72a8-4268-a1fb-278ca587e105, f11abba6-d6f5-4f30-8e50-87a312c81a9d]
---*/
// every block has need, why and met-when, no solution, no owner, and a Case that verifies it
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p3, standard, target } from './conformance.ts';

test('P3: every block has need, why and met-when, no solution, no owner, and a Case that verifies it', () => {
  assert.ok(existsSync(standard), 'the planning standard exists: 13-source/skill/references/plan.md');
  assert.deepEqual(p3(), [], `${target} conforms`);
});
