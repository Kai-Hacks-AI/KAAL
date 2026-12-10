/*---
id: TC16
guid: 833cffb8-7475-4df5-a15c-365412b90484
verifies: [e2ae4937-9cf6-4a09-9d9d-66be1f84804e]
---*/
// Change Case of CHG7: it verifies the delta of G3 directly and dies with the Change. It executes no Case and reads no Observer report.
// Delta: the Skill source is declared and names only CHG, GAP and BLK.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const json = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('TC16: the Skill is built from 13-source and names the current ids', () => {
  assert.equal(json.kaalBuild?.skill?.source, '13-source/skills/kaal-changes');
  const skill = join(pkg, '13-source', 'skills', 'kaal-changes', 'SKILL.md');
  assert.ok(existsSync(skill), 'SKILL.md is in the Skill source');
  const text = readFileSync(skill, 'utf8');
  for (const form of ['CHG<n>', 'GAP<n>', 'BLK<n>']) assert.ok(text.includes(form), `the Skill names ${form}`);
  assert.doesNotMatch(text, /\bC<n>|\bG<n>|\bB<n>/, 'the Skill names no old id form');
});
