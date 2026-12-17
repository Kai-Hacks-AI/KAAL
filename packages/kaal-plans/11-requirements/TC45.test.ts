/*---
id: TC45
guid: f6b5c55f-618f-476d-809e-d0a53a8c1904
verifies: [b0904d36-0e7e-4f9f-ae39-45cafafff0fe]
---*/
// The command is part of the Skill: source folder, build declaration, bin and files (REQ19). It reads the manifest, tsconfig and tree; it builds nothing.
// RED at PLAN: the command is built apart from the Skill (CHG12).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const manifest = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));
const tsconfig = JSON.parse(readFileSync(join(own, 'tsconfig.json'), 'utf8'));

test('TC45: the Skill source holds SKILL.md, references and the command', () => {
  assert.equal(manifest.kaalBuild?.skill?.source, '13-source/skills/kaal-plans');
  for (const part of ['SKILL.md', 'references', join('scripts', 'kaal-plans.ts')]) assert.ok(existsSync(join(own, '13-source', 'skills', 'kaal-plans', part)), `${part} is in the Skill source`);
});

test('TC45: bin names the command built beside the Skill and files lists no other built folder', () => {
  assert.equal(manifest.bin?.['kaal-plans'], 'skills/kaal-plans/scripts/kaal-plans.js');
  assert.deepEqual([...manifest.files].sort(), ['AGENTS.md', 'skills/kaal-plans/']);
});

test('TC45: the build compiles from the Skill source folder', () => {
  assert.equal(tsconfig.compilerOptions?.rootDir, '13-source');
  assert.deepEqual(tsconfig.include, ['13-source/**/*.ts']);
});
