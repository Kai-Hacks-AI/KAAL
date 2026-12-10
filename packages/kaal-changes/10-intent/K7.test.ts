/*---
id: K7
guid: 2630cf65-1381-4753-80e1-b4c2cd235346
verifies: [76b27b98-111f-4889-85c7-2338df98836e]
---*/
// the Skill is deployable by BOOTS' layout and the package ships it with a declared build (the Skill built from 13-source). Structural only: whether an agent places a better Change
// with the Skill is RH1, evidence read by an Observer, not by this Case.
// RED at the C1 amendment: neither the Skill nor the package declaration exists yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own, skill } from '../13-source/skills/kaal-changes/libs/conformance.ts';

test('K7: the Skill SKILL.md names the Skill and points at the reference it ships', () => {
  const file = join(skill, 'SKILL.md');
  assert.ok(existsSync(file), 'SKILL.md exists in the Skill');
  const text = readFileSync(file, 'utf8');
  assert.match(text, /^name:\s*kaal-changes\s*$/m);
  assert.match(text, /^description:\s*\S.+$/m);
  assert.match(text, /references\/change\.md/);
  assert.ok(existsSync(join(skill, 'references', 'change.md')), 'the reference ships inside the Skill folder');
});

test('K7: package.json declares the build and ships the Skill and dist', () => {
  assert.ok(existsSync(join(own, 'package.json')), 'package.json exists');
  const pkg = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));
  assert.equal(pkg.kaalBuild?.language, 'typescript');
  assert.equal(pkg.kaalBuild?.output, 'dist');
  assert.ok(pkg.files?.includes('skills/'), 'files lists skills/');
  assert.equal(pkg.kaalBuild?.skill?.source, '13-source/skills/kaal-changes', 'the Skill is built from its source');
});
