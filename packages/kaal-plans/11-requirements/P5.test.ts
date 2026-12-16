/*---
id: P5
guid: 47653e1e-faa0-454f-ab56-afb879e8f8d0
verifies: [85b55f76-9f4a-4eab-9580-f59aa0250289]
---*/
// the planning reference exists and its frontmatter declares planning-content
// RED at PLAN: the reference does not exist yet (G1).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { standard } from './conformance.ts';

test('P5: references/plan.md exists and declares planning-content', () => {
  assert.ok(existsSync(standard), 'the reference exists: 13-source/skills/kaal-plans/references/plan.md');
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(standard, 'utf8'));
  assert.ok(front, 'the reference has frontmatter');
  assert.match(front[1], /^declares:\s*\[[^\]]*\bplanning-content\b[^\]]*\]/m, 'frontmatter declares planning-content');
});
