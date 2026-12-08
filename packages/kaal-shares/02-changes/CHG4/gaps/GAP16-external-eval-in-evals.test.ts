/*---
id: TC431
guid: 5d8b3e71-2a96-4c04-b1f7-0e9a6c4d8f25
verifies: [4769591b-0285-4bed-a538-7ddac5a8e489]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoot } from '../11-requirements/test-cases/support.ts';

test('GAP16: the delta exists', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const skill = join(root, 'skills', 'kaal-shares');
  assert.ok(existsSync(join(skill, 'references', 'external-eval.json')), 'the definition ships in references/');
  assert.ok(!existsSync(join(skill, 'evals', 'external.json')), 'it no longer sits in evals/');
});
