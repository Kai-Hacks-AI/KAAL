/*---
id: TC53
guid: 4d1c7a6e-6f0a-4b6c-9d57-2b8f3a1e5c90
verifies: [90a73d3c-d45c-4170-8b5e-6f9c08a6fd17]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from './fixtures/built.ts';

const root = builtSkill();
const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
const refPath = join(root, 'references', 'failing-ci.md');

test('REQ12: the Skill links the failure-repair reference', () => {
  assert.match(skill, /references\/failing-ci\.md/);
});

test('REQ12: the reference teaches reproduce, read the answer, and fix', () => {
  assert.ok(existsSync(refPath), 'references/failing-ci.md is in the built Skill');
  const ref = readFileSync(refPath, 'utf8');
  assert.match(ref, /kaal-guides verify skill/, 'names the command the row runs');
  assert.match(ref, /npm ci/, 'says what must be in place first');
  for (const word of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.match(ref, new RegExp(`\\b${word}\\b`), `reads ${word}`);
  assert.match(ref, /never (edit|change|weaken)[^.]*\b(check|evidence)/i, 'the check and its evidence are not what gets fixed');
});

test('REQ12: the reference states that presence is not proof and an agent rehearsal comes first', () => {
  const ref = readFileSync(refPath, 'utf8');
  assert.match(ref, /agent rehearsal/);
  assert.match(ref, /Workflow|need not belong to the row's owner/i, 'the Skill a row points to may belong to another capability');
});
