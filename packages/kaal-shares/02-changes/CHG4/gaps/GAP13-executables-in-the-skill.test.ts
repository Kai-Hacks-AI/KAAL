/*---
id: TC414
guid: 7070a3c4-3254-4b7a-9a27-65777aabb811
verifies: [59be50ec-bc92-4ca9-b680-00c85dd94981]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binRel, libRel } from '../11-requirements/test-cases/support.ts';

test('GAP13: the delta exists', () => {
  assert.ok(binRel()?.startsWith('skills/kaal-shares/scripts/'), 'bin points into the Skill scripts');
  assert.ok(libRel()?.replace(/^\.\//, '').startsWith('skills/kaal-shares/libs/'), 'exports points into the Skill libs');
});
