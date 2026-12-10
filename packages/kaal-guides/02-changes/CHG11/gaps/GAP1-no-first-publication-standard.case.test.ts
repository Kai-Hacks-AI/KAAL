/*---
id: TC45
guid: 58c63bf5-6ee7-4ad9-a1ae-ffbb96be24f7
verifies: [8afa74d3-752a-45ec-b83d-954d7c2c4fd9]
---*/
// Judges structure only. It reads no other capability's PLAN; agreement with the contracts is settled by the DO against main.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const skill = join(import.meta.dirname, '../../../13-source/skills/kaal-guides');
const reference = join(skill, 'references/first-publication.md');
const template = join(skill, 'assets/first-publication-authorization.json');

test('GAP1: the Skill carries the reference and the authorization template', () => {
  assert.ok(existsSync(reference), 'references/first-publication.md');
  assert.ok(existsSync(template), 'assets/first-publication-authorization.json');
});

test('GAP1: the template is an authorization.json with the fields the contracts name, plus who and when', () => {
  const doc = JSON.parse(readFileSync(template, 'utf8'));
  for (const key of ['name', 'version', 'integrity', 'destination', 'distTag', 'registry', 'sourceRevision', 'firstPublication', 'authorizedBy', 'authorizedAt']) assert.ok(key in doc, `template field ${key}`);
  assert.equal(doc.firstPublication, true);
});

test('GAP1: the expected state is a data block a check can read', () => {
  const block = /```json expected-state\n([\s\S]*?)\n```/.exec(readFileSync(reference, 'utf8'))?.[1];
  assert.ok(block, 'an expected-state block');
  const state = JSON.parse(block);
  assert.deepEqual([...state.versions].sort(), ['0.0.0-stage', '<release>']);
  assert.deepEqual(state.distTags, { latest: '<release>', next: '<release>' });
});
