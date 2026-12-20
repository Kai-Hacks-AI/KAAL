/*---
id: TC39
guid: 3ad336de-2df5-4608-be03-922fa56fde26
verifies: [b516e161-d49a-4f09-a9cf-e107e9a468bc]
---*/
// The package declares a consumer AGENTS.md apart from the development one and links the delivered Skill path (REQ17). It reads the manifest and files; it builds nothing.
// RED at PLAN: no consumer AGENTS.md is declared yet (CHG10).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const manifest = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));
const source = manifest.kaalBuild?.agents?.source as string | undefined;
const skill = manifest.kaalBuild?.skill as { name: string; source: string } | undefined;

test('TC39: the build declares a consumer AGENTS.md that is a file inside the package and not the root one', () => {
  assert.ok(source, 'kaalBuild.agents.source is declared');
  const file = resolve(own, source);
  assert.ok(file.startsWith(own + '/') && statSync(file).isFile(), 'a regular file inside the package');
  assert.notEqual(file, join(own, 'AGENTS.md'), 'not the development AGENTS.md');
  assert.ok((manifest.files as string[]).includes('AGENTS.md'), 'files lists AGENTS.md');
});

test('TC39: the consumer file links the delivered Skill, which the declared source provides', () => {
  assert.ok(source && skill, 'the consumer file and the Skill are declared');
  const text = readFileSync(resolve(own, source), 'utf8');
  assert.ok(text.includes(`(skills/${skill.name}/SKILL.md)`), 'links skills/<name>/SKILL.md');
  assert.ok(existsSync(join(own, skill.source, 'SKILL.md')), 'the Skill source it maps to holds SKILL.md');
});
