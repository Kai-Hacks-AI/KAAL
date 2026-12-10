/*---
id: TC441
guid: 15c18be5-2333-4821-a453-d2bc9fbcab61
verifies: [de56d4da-4178-4c79-a97a-46b887d90221]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG9. RED until the DO.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoot } from '../../../11-requirements/support.ts';

test('GAP24: the external eval definition names verify result, not the retired check', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const text = readFileSync(join(root, 'skills', 'kaal-shares', 'references', 'external-eval.json'), 'utf8');
  assert.ok(!/kaal-shares\s+check\b/.test(text), 'the retired verb is gone');
  assert.ok(/kaal-shares verify result/.test(text), 'the check names verify result');
});
