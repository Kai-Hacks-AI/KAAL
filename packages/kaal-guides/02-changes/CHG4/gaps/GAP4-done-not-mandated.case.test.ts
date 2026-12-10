/*---
id: TC18
guid: 6cbcb7c7-00a6-47ec-9bba-1e3309a314d7
verifies: [30f03596-827c-490e-a369-78a27e35ea6b]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

const skill = readFileSync(join(builtSkill(), 'SKILL.md'), 'utf8');

test('GAP4: the Skill has a Done rule and not the older verify form', () => {
  assert.match(skill, /^## Done/m, 'a Done section exists');
  assert.doesNotMatch(skill, /verify <skill-dir>/, 'the older form is gone');
});
