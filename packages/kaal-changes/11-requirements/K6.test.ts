/*---
id: K6
guid: 3db2ec6a-f347-4364-99e0-0af2ee1d9669
verifies: [e26bb82d-8bd8-4ee9-8462-e3b7ee651ab4]
---*/
// kaal-changes declares the container only: the shipped Skill carries no verdict field, and no import leaves the package.
// RED at the C1 amendment: the Skill does not ship yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own, skill, walk } from '../13-source/skills/kaal-changes/libs/conformance.ts';


test('K6: the shipped Skill holds no verdict field', () => {
  assert.ok(existsSync(join(skill, 'SKILL.md')), 'the Skill ships SKILL.md');
  for (const f of walk(skill).filter((p) => p.endsWith('.md'))) {
    const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(f, 'utf8'))?.[1] ?? '';
    assert.doesNotMatch(head, /^(status|blocked|ready|done|verdict):/m, `${f} carries a verdict field`);
  }
});

test('K6: no import leaves the package', () => {
  for (const f of ['10-intent', '11-requirements', join('13-source', 'skills', 'kaal-changes', 'libs')].flatMap((d) => walk(join(own, d))).filter((p) => p.endsWith('.ts'))) {
    for (const m of readFileSync(f, 'utf8').matchAll(/from\s+'([^']+)'/g)) {
      assert.match(m[1], /^(node:|\.{1,2}\/)/, `${f} imports ${m[1]}`);
    }
  }
});
