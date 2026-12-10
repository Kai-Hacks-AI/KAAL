/*---
id: TC1
guid: c9c8d842-d5b7-48e8-accd-f277cc061587
verifies: [e96794de-0d80-46bd-a16f-7915ce22369d]
---*/
// Permanent requirement Case: the What through the public interface only. It stays when the architecture changes. Imports nothing outside node:*. RED today: kaal-controls does not exist.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';


const skill = join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-controls', 'SKILL.md');

test('TC1: the Skill teaches the four control types, when each applies, and the way of working', () => {
  assert.ok(existsSync(skill), 'the Skill exists');
  const text = readFileSync(skill, 'utf8');
  assert.match(text, /^---\nname: kaal-controls\n/, 'the Skill is named kaal-controls');
  assert.match(text, /^description: .+/m, 'the Skill says when to use it');
  for (const type of ['direct', 'prevent', 'detect', 'correct']) {
    assert.match(text, new RegExp(`\\*\\*${type}\\*\\*`, 'i'), `the Skill teaches ${type}`);
  }
  assert.doesNotMatch(text, /\bjudg/i, 'CONTROLS is not defined as a judge');
  assert.match(text, /deterministic/i, 'validation is deterministic against explicit rules');
  assert.match(text, /successful execution/i, 'GREEN evidence needs a successful execution');
  assert.match(text, /UNKNOWN/, 'missing evidence is UNKNOWN');
  assert.match(text, /never a pass|never PASS/i, 'UNKNOWN is never a pass');
  assert.match(text, /does not authorize remediation|never authorizes remediation/i, 'a pointer to the Skill never authorizes remediation');
  assert.match(text, /kaal-controls detect required/, 'the one command of the minimum is named');
  assert.doesNotMatch(text, /kaal-controls check\b/, 'CONTROLS does not check');
});
