/*---
id: TC52
guid: b928666d-e498-4979-a8fb-579a0e9a8cf1
verifies: [e10a0128-9724-47b0-8e42-5de5cb5121ce]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

const root = builtSkill();
const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
const refPath = join(root, 'references', 'failing-ci.md');

test('GAP1: the Skill links the failure-repair reference', () => {
  assert.match(skill, /references\/failing-ci\.md/);
});

test('GAP1: the reference teaches reproduce, read the answer, and fix', () => {
  assert.ok(existsSync(refPath), 'references/failing-ci.md is in the built Skill');
  const ref = readFileSync(refPath, 'utf8');
  assert.match(ref, /kaal-guides verify skill/, 'names the command the row runs');
  assert.match(ref, /npm ci/, 'says what must be in place first');
  for (const word of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.match(ref, new RegExp(`\\b${word}\\b`), `reads ${word}`);
  assert.match(ref, /never (edit|change|weaken)[^.]*\b(check|evidence)/i, 'the check and its evidence are not what gets fixed');
});
