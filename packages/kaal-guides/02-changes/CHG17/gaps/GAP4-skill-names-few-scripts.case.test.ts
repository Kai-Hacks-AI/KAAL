/*---
id: TC68
guid: 3b8f7c1d-95a2-4e60-b4d3-1c0a6e9f2d78
verifies: [6e1d3b9a-2f47-4c58-8a0b-5d7c9e413f26]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

test('GAP4: SKILL.md names every command that help lists under Usage', () => {
  const help = run(['help']).stdout;
  const usage = help.slice(help.indexOf('Usage:'), help.indexOf('Exit codes:'));
  const names = [...new Set([...usage.matchAll(/kaal-guides verify (\w+)/g)].map((m) => m[1]))];
  assert.ok(names.length >= 3, `help lists the verify commands: ${names}`);
  const skill = readFileSync(join(builtSkill(), 'SKILL.md'), 'utf8');
  for (const name of names) assert.match(skill, new RegExp(`kaal-guides verify ${name}\\b`), `SKILL.md names kaal-guides verify ${name}`);
});
