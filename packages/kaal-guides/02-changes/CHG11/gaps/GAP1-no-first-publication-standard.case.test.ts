/*---
id: TC45
guid: 58c63bf5-6ee7-4ad9-a1ae-ffbb96be24f7
verifies: [8afa74d3-752a-45ec-b83d-954d7c2c4fd9]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const skill = join(import.meta.dirname, '../../../13-source/skills/kaal-guides');
const reference = join(skill, 'references/first-publication.md');
const template = join(skill, 'assets/first-publication-authorization.md');
const chg28 = join(import.meta.dirname, '../../../../../engineering/.kaal/02-changes/CHG28/plan.md');

const keys = (text: string): string[] => {
  const head = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
  return head.split('\n').map((l) => /^([A-Za-z][\w]*):/.exec(l)?.[1]).filter((k): k is string => !!k);
};

test('GAP1: the Skill carries the reference and the authorization template', () => {
  assert.ok(existsSync(reference), 'references/first-publication.md');
  assert.ok(existsSync(template), 'assets/first-publication-authorization.md');
});

test('GAP1: the template carries every field Engineering authorizes, plus who and when', (context) => {
  if (!existsSync(chg28)) { context.todo('Engineering CHG28 is not in this checkout: UNKNOWN'); return; }
  const item = /^18\. .*$/m.exec(readFileSync(chg28, 'utf8'))?.[0] ?? '';
  const fields = [...item.matchAll(/`(name|version|integrity|distTag|destination|registry|revision)`/g)].map((m) => m[1]);
  assert.equal(new Set(fields).size, 7, 'CHG28 item 18 names the seven authorized fields');
  const have = keys(readFileSync(template, 'utf8'));
  for (const f of [...new Set(fields), 'authorizedBy', 'authorizedAt']) assert.ok(have.includes(f), `template field ${f}`);
});

test('GAP1: the expected registry state is a data block a check can read', () => {
  const block = /```json expected-state\n([\s\S]*?)\n```/.exec(readFileSync(reference, 'utf8'))?.[1];
  assert.ok(block, 'an expected-state block');
  const state = JSON.parse(block);
  assert.deepEqual([...state.versions].sort(), ['0.0.0-stage', '<release>']);
  assert.deepEqual(state.distTags, { latest: '<release>', next: '<release>' });
});
