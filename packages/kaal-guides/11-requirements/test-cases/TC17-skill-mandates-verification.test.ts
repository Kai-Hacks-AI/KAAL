/*---
id: TC17
guid: 46fc97fa-1faa-4ac0-88f2-2a1853eccf15
verifies: [2f08c9aa-a5b4-4dc3-9996-47194177f958]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from './fixtures/built.ts';

const root = builtSkill();
const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
const scripts = existsSync(join(root, 'scripts', 'AGENTS.md')) ? readFileSync(join(root, 'scripts', 'AGENTS.md'), 'utf8') : '';

test('REQ5: the Skill defines done as PASS on the dist Skill, and scripts/AGENTS.md gives the command', () => {
  assert.match(skill, /\bdist\b/, 'verifies the prepared Skill in dist');
  assert.match(skill, /PASS/, 'done is a PASS');
  assert.match(skill, /UNKNOWN/, 'UNKNOWN is not done');
  assert.match(skill, /references\/skill-validity\.md/, 'links the rules');
  assert.doesNotMatch(skill, /verify <skill-dir>/, 'no longer teaches the older form');
  assert.match(scripts, /kaal-guides verify skill/, 'scripts/AGENTS.md names the command');
  assert.match(scripts, /kaal-packages verify dist/, 'scripts/AGENTS.md says CI runs the same check');
});
