/*---
id: TC11
guid: 246efca5-720e-45f4-ad3c-3049d913ae48
verifies: [1b76a7ef-7198-4987-8828-f40c7218163e]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binRel, libRel } from '../11-requirements/test-cases/support.ts';

test('GAP8: the delta exists', () => {
  assert.ok(binRel()?.startsWith('skills/kaal-guards/scripts/'), 'bin points into the Skill scripts');
  assert.ok(libRel()?.replace(/^\.\//, '').startsWith('skills/kaal-guards/libs/'), 'exports points into the Skill libs');
});
