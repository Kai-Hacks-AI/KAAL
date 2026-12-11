/*---
id: TC31
guid: cb4753a2-b483-4eb4-9199-688d2f6a87e9
verifies: [2f13f04f-ee92-4aec-b42c-36b66bba4f7f]
---*/
// The package ships an AGENTS.md that points to the delivered Skill path, which maps to the declared source (REQ14). It reads the file, the manifest and the links; it builds nothing.
// RED at PLAN: the AGENTS.md of CHG7 links the source path and the build declares no Skill yet (CHG8 amendment).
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

test('TC31: AGENTS.md points to the delivered Skill path, which maps to a SKILL.md in the declared source', () => {
  assert.ok(existsSync(file), 'AGENTS.md exists');
  const skill = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).kaalBuild?.skill as { name?: string; source?: string } | undefined;
  assert.ok(skill?.name && skill.source, 'the build declares the Skill');
  const links = [...readFileSync(file, 'utf8').matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((target) => !/^[a-z]+:/i.test(target));
  assert.ok(links.includes(`skills/${skill.name}/SKILL.md`), `it links to skills/${skill.name}/SKILL.md, the delivered path`);
  assert.ok(existsSync(join(own, skill.source, 'SKILL.md')), 'the delivered path maps to a SKILL.md in the declared source');
});
