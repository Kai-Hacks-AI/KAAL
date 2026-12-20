/*---
id: TC33
guid: 7b6b444d-0e2e-4907-8d31-12072cd78233
verifies: [a28cc86f-4a79-434d-83c4-a1b1a1f56bfe]
---*/
// The package declares its Skill in the build and lists the built folder in files (REQ15). It reads the manifest and the source folder; it builds nothing.
// RED at PLAN: the build declares no Skill yet (CHG8).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const manifest = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));
const skill = manifest.kaalBuild?.skill as { name?: string; source?: string } | undefined;

test('TC33: the build declares a Skill with a valid name and an existing source holding SKILL.md', () => {
  assert.ok(skill, 'kaalBuild.skill is declared');
  assert.match(String(skill.name), /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(skill.source && existsSync(join(own, skill.source, 'SKILL.md')), 'the source folder holds SKILL.md');
});

test('TC33: files lists the built Skill folder', () => {
  assert.ok(skill?.name, 'kaalBuild.skill is declared');
  assert.ok((manifest.files as string[]).includes(`skills/${skill.name}/`), `files lists skills/${skill.name}/`);
});
