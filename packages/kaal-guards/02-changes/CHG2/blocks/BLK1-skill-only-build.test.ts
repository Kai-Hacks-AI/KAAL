/*---
id: TC12
guid: 29c9b31f-40f9-4b2b-85bc-8d43aa3c6d53
verifies: [97781785-ba10-4fb6-bf91-c0b0a1e3b46b]
---*/
// Block Case in the Change. It observes what the declared build produced: the compiled Skill JavaScript beside its sources.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pkg } from '../11-requirements/test-cases/support.ts';

test('BLK1: the declared build carries the compiled Skill', () => {
  const skill = [join(pkg, 'skills', 'kaal-guards'), join(pkg, 'dist', 'skills', 'kaal-guards')].find((d) => existsSync(d));
  assert.ok(skill, 'the built package holds the Skill');
  assert.ok(existsSync(join(skill, 'SKILL.md')), 'with its SKILL.md');
  assert.ok(existsSync(join(skill, 'libs', 'index.js')), 'and the compiled library');
  assert.ok(existsSync(join(skill, 'scripts', 'cli.js')), 'and the compiled command');
});
