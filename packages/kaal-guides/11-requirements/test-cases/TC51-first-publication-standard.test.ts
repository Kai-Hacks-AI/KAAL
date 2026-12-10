/*---
id: TC51
guid: fb0901d8-8aaf-473d-8fba-9dada79244e4
verifies: [d494b229-46fb-448e-b08a-1a53491a5a2a]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const skill = join(import.meta.dirname, '../../13-source/skills/kaal-guides');

test('REQ11: the Skill carries the first-publication reference, the authorization template and a link to the reference', () => {
  assert.ok(existsSync(join(skill, 'references/first-publication.md')));
  assert.ok(existsSync(join(skill, 'assets/first-publication-authorization.json')));
  assert.ok(readFileSync(join(skill, 'SKILL.md'), 'utf8').includes('](references/first-publication.md)'), 'SKILL.md links the reference');
});

test('REQ11: the authorization template is a complete authorization.json for a first publication', () => {
  const doc = JSON.parse(readFileSync(join(skill, 'assets/first-publication-authorization.json'), 'utf8'));
  for (const key of ['name', 'version', 'integrity', 'destination', 'registry', 'distTag', 'sourceRevision', 'firstPublication', 'authorizedBy', 'authorizedAt']) assert.ok(key in doc, key);
  assert.equal(doc.firstPublication, true);
});

test('REQ11: the expected state is data a check can read, and the runbook points at the release folder under 02-releases', () => {
  const text = readFileSync(join(skill, 'references/first-publication.md'), 'utf8');
  const state = JSON.parse(/```json expected-state\n([\s\S]*?)\n```/.exec(text)?.[1] ?? 'null');
  assert.deepEqual([...state.versions].sort(), ['0.0.0-stage', '<release>']);
  assert.deepEqual(state.distTags, { latest: '<release>', next: '<release>' });
  assert.ok(text.includes('02-releases/'), 'the release folder is RELEASES\' place');
});
