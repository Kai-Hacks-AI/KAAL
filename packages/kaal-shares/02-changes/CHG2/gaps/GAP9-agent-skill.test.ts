/*---
id: TC409
guid: 4206f302-61ea-41a0-9dbd-81e0d635dd98
verifies: [d152223e-8008-4e6d-b44a-fdc5eefb98ec]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { skillDir } from '../../../11-requirements/skill-support.ts';

test('GAP9: the delta exists', () => {
  const dir = skillDir();
  assert.ok(dir && existsSync(join(dir, 'SKILL.md')), 'the built package carries skills/kaal-shares/SKILL.md');
});
