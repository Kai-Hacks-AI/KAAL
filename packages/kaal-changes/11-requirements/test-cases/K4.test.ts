/*---
id: K4
guid: a323d444-a888-47f7-89ad-25722f0eee40
verifies: [7385451f-fb02-42b7-82d7-941bf189ea0c, 44399bc1-697d-4ab8-9681-415757825dae, 8f6d0343-3fbb-4603-ba80-2d5ba49ffad8]
---*/
// the minimal container reference exists and declares change-container
// RED at PLAN: the reference does not exist yet (G4).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { standard } from './conformance.ts';

test('K4: references/change.md exists and declares change-container', () => {
  assert.ok(existsSync(standard), 'the reference exists: 13-source/skill/references/change.md');
  const head = readFileSync(standard, 'utf8').slice(0, 600);
  assert.match(head, /^declares:\s*\[[^\]]*change-container/m, 'frontmatter declares change-container');
});
