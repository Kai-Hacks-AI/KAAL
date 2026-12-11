/*---
id: TC34
guid: 386924cc-4424-4e90-bbb9-2c2d5e1b3a01
verifies: [5133ca90-96b8-4e45-b570-00d05573c3f1]
---*/
// Change Test Case of CHG12: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the check reports a Change record that states a type it does not know, as it could not before.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../../../13-source/skills/kaal-changes/libs/check.ts';

test('TC34: a Change record with an unknown type is reported with the type as written', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc34-'));
  mkdirSync(join(root, '02-changes/CHG1'), { recursive: true });
  writeFileSync(join(root, '02-changes/CHG1/change.md'), `---\nid: CHG1\nguid: ${randomUUID()}\ntype: urgent\n---\n`);
  const facts = check(root).filter((f) => (f.rule as string) === 'REQ22');
  assert.deepEqual(facts.map((f) => [f.found, f.expected]), [['urgent', 'normal, standard or emergency']]);
});
