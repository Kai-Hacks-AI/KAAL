/*---
id: TC68
guid: 3b8f7c1d-95a2-4e60-b4d3-1c0a6e9f2d78
verifies: [6e1d3b9a-2f47-4c58-8a0b-5d7c9e413f26]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

const root = builtSkill();
const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
const sections = skill.split(/^## /m);
const last = sections[sections.length - 1];

test('GAP4: SKILL.md names no command; its last section only points at scripts/, in a few lines', () => {
  assert.ok(sections.length > 1, 'SKILL.md has sections');
  assert.doesNotMatch(skill, /kaal-guides (verify|help)|npm exec/, 'SKILL.md names no command');
  assert.match(last, /\(scripts\/(AGENTS\.md)?\)|`scripts\/`/, 'the last section points at the scripts directory');
  assert.ok(last.trim().split('\n').length <= 6, 'the pointer is small');
});

test('GAP4: scripts/ carries its own AGENTS.md saying which script serves which job and when', () => {
  const agents = join(root, 'scripts', 'AGENTS.md');
  assert.ok(existsSync(agents), 'scripts/AGENTS.md ships with the Skill');
  const text = readFileSync(agents, 'utf8');
  for (const name of ['skill', 'eval', 'self']) assert.match(text, new RegExp(`verify ${name}\\b`), `scripts/AGENTS.md covers verify ${name}`);
});

test('GAP4: help says, for every command under Usage, what it is for and when to use it', () => {
  const help = run(['help']).stdout;
  const usage = help.slice(help.indexOf('Usage:'), help.indexOf('Exit codes:'));
  const names = [...new Set([...usage.matchAll(/kaal-guides verify (\w+)/g)].map((m) => m[1]))];
  assert.ok(names.length >= 3, `help lists the verify commands: ${names}`);
  for (const name of names) {
    const line = help.split('\n').find((l) => new RegExp(`verify ${name}\\b`).test(l) && /\b(for|when)\b/i.test(l));
    assert.ok(line, `help says what verify ${name} is for and when to use it`);
  }
});
