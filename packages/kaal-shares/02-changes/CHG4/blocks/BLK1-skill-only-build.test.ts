/*---
id: TC415
guid: f610b61c-b8e7-460a-90df-59fbc2f65e4f
verifies: [25fcaca6-9aca-4d1d-a353-ebeef02a5363]
---*/
// Block Case in the Change. It observes what the declared build produced: the compiled Skill JavaScript beside its sources.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pkg } from '../11-requirements/test-cases/support.ts';

test('BLK1: the declared build carries the compiled Skill', () => {
  const skill = [join(pkg, 'skills', 'kaal-shares'), join(pkg, 'dist', 'skills', 'kaal-shares')].find((d) => existsSync(d));
  assert.ok(skill, 'the built package holds the Skill');
  assert.ok(existsSync(join(skill, 'SKILL.md')), 'with its SKILL.md');
  assert.ok(existsSync(join(skill, 'libs', 'index.js')), 'and the compiled library');
  assert.ok(existsSync(join(skill, 'scripts', 'cli.js')), 'and the compiled command');
});
