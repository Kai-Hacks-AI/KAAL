/*---
id: K4
guid: a323d444-a888-47f7-89ad-25722f0eee40
verifies: [588234de-bcd2-472b-adfd-949a708cd88d]
---*/
// the minimal container reference exists, declares change-container and case-placement
// RED at PLAN: the reference does not exist yet (G4).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { standard } from './conformance.ts';

test('K4: references/change.md exists and declares change-container and case-placement', () => {
  assert.ok(existsSync(standard), 'the reference exists: 13-source/skill/references/change.md');
  const head = readFileSync(standard, 'utf8').slice(0, 600);
  assert.match(head, /^declares:\s*\[[^\]]*change-container/m, 'frontmatter declares change-container');
  assert.match(head, /^declares:\s*\[[^\]]*case-placement/m, 'frontmatter declares case-placement');
});
