/*---
id: TC31
guid: cb4753a2-b483-4eb4-9199-688d2f6a87e9
verifies: [2f13f04f-ee92-4aec-b42c-36b66bba4f7f]
---*/
// The package ships an AGENTS.md that points to the Skill by a link that resolves (REQ14). It reads the file, the manifest and the links.
// RED at PLAN: the package has no AGENTS.md yet (CHG7).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const file = join(own, 'AGENTS.md');

test('TC31: AGENTS.md exists at the package root and the tarball ships it', () => {
  assert.ok(existsSync(file), 'AGENTS.md exists');
  assert.ok(readFileSync(file, 'utf8').trim().length > 0, 'it is not empty');
  const files = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).files as string[];
  assert.ok(files.includes('AGENTS.md'), 'files lists AGENTS.md');
});

test('TC31: AGENTS.md points to the Skill by a link that resolves', () => {
  assert.ok(existsSync(file), 'AGENTS.md exists');
  const links = [...readFileSync(file, 'utf8').matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((target) => !/^[a-z]+:/i.test(target));
  const skills = links.filter((target) => /(^|\/)SKILL\.md$/.test(target));
  assert.ok(skills.length > 0, 'it links to a SKILL.md');
  for (const target of skills) assert.ok(existsSync(resolve(dirname(file), target)), `${target} resolves`);
});
