/*---
id: TC38
guid: a8829b84-45e2-469a-9467-9055ffee0293
verifies: [713a8efc-c6c7-4cab-bb31-91ead270f435]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { packageRoot } from './fixtures/boots-build.ts';

test('TC38 verifies REQ13: the Skill installs BOOTS so that it persists', () => {
  const skill = readFileSync(join(packageRoot, '13-source', 'skills', 'kaal-boots', 'SKILL.md'), 'utf8');
  assert.match(skill, /npm install --save [^\n]*kaal-boots/, 'the Skill installs BOOTS with --save');
  assert.doesNotMatch(skill, /--no-save/, 'the Skill never suggests --no-save');
});
