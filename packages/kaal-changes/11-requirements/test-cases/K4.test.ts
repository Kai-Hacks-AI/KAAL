/*---
id: K4
guid: a323d444-a888-47f7-89ad-25722f0eee40
verifies: [588234de-bcd2-472b-adfd-949a708cd88d]
---*/
// the minimal container reference exists, declares change-container and states where change Cases and target Cases live
// RED at PLAN: the reference does not exist yet (G4).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { standard } from './conformance.ts';

test('K4: references/change.md exists, declares change-container and states the Case placement', () => {
  assert.ok(existsSync(standard), 'the reference exists: 13-source/skill/references/change.md');
  const text = readFileSync(standard, 'utf8');
  const head = text.slice(0, 600);
  assert.match(head, /^declares:\s*\[[^\]]*change-container/m, 'frontmatter declares change-container');
  assert.match(text, /change Cases live in the Change folder/i, 'states that change Cases live in the Change folder');
  assert.match(text, /target Cases live in the solution/i, 'states that target Cases live in the solution');
});
