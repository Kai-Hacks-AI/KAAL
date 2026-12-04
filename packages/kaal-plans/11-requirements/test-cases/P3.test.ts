/*---
id: P3
guid: 52a1271e-e229-41c0-967b-21654bbbd211
verifies: [e64485ba-72a8-4268-a1fb-278ca587e105]
---*/
// every block declares a need and its role, no status, solution or owner, and a Case verifies it
// RED at PLAN: the standard that this Case checks a package against does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { p3, standard, target } from './conformance.ts';

test('P3: every block declares a need and its role, no status, solution or owner, and a Case verifies it', () => {
  assert.ok(existsSync(standard), 'the planning standard exists: 13-source/skill/references/plan.md');
  assert.deepEqual(p3(), [], `${target} conforms`);
});

test('P3: a block with status in its frontmatter is rejected', () => {
  const fixture = join(import.meta.dirname, 'fixtures', 'status');
  assert.notDeepEqual(p3(fixture), [], 'status in the frontmatter of a block is flagged');
});
