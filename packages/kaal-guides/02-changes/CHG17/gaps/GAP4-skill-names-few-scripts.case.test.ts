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

const skill = readFileSync(join(builtSkill(), 'SKILL.md'), 'utf8');
const sections = skill.split(/^## /m);
const last = sections[sections.length - 1];
const before = sections.slice(0, -1).join('## ');

test('GAP4: the body of SKILL.md needs no binary; only the last section points at them, in a few lines, at `kaal-guides help`', () => {
  assert.ok(sections.length > 1, 'SKILL.md has sections');
  assert.doesNotMatch(before, /kaal-guides (verify|help)|npm exec/, 'no command is required before the last section');
  assert.match(last, /kaal-guides help/, 'the last section points at help');
  assert.ok(last.trim().split('\n').length <= 6, 'the pointer is small');
});

test('GAP4: help says, for every command under Usage, what it is for and when to use it', () => {
  const help = run(['help']).stdout;
  const usage = help.slice(help.indexOf('Usage:'), help.indexOf('Exit codes:'));
  const names = [...new Set([...usage.matchAll(/kaal-guides verify (\w+)/g)].map((m) => m[1]))];
  assert.ok(names.length >= 3, `help lists the verify commands: ${names}`);
  for (const name of names) {
    const line = help.split('\n').find((l) => new RegExp(`^\\s*verify ${name}\\b|^\\s*kaal-guides verify ${name}\\b.*(for|when|use)`, 'i').test(l) && /\b(for|when|use)\b/i.test(l));
    assert.ok(line, `help says what verify ${name} is for and when to use it`);
  }
});
