/*---
id: P5
guid: 7303c527-6baa-4a43-9ff7-e8e712979c83
verifies: [c75e05a1-7cc2-4780-b1c1-2805d3b47cea]
---*/
// target Cases are in the solution's test-cases, change-only Cases in the Change
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { p5, standard, target } from './conformance.ts';

test('P5: target Cases are in the solution's test-cases, change-only Cases in the Change', () => {
  assert.ok(existsSync(standard), 'the Change standard exists: 13-source/skill/references/change.md');
  assert.deepEqual(p5(), [], `${target} conforms`);
});
