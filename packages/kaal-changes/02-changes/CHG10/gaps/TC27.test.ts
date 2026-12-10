/*---
id: TC27
guid: 598e7a0f-b44e-495a-a9cd-e02d46b6afb5
verifies: [c47a255a-d7bd-41a7-ac5e-0b8999b8056f]
---*/
// Change Test Case of CHG10: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the check reports the foreign guid a plan Test Case names, as written and unresolved, where it reported nothing before.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../../../13-source/skills/kaal-changes/libs/check.ts';

function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }

test('TC27: a plan Test Case that names the supplier Change is reported with that guid as written', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc27-'));
  const [c, b, supplier] = [randomUUID(), randomUUID(), randomUUID()];
  put(root, '02-changes/CHG1/change.md', `---\nid: CHG1\nguid: ${c}\n---\n`);
  put(root, '02-changes/CHG1/plan.md', `---\nid: PLN1\nguid: ${randomUUID()}\n---\n`);
  put(root, '02-changes/CHG1/blocks/BLK1-b.md', `---\nid: BLK1\nguid: ${b}\n---\n`);
  put(root, '02-changes/CHG1/blocks/TCb.test.ts', `/*---\nid: TCb\nguid: ${randomUUID()}\nverifies: [${b}, ${supplier}]\n---*/\n`);
  const reported = check(root).filter((f) => (f.rule as string) === 'REQ19');
  assert.deepEqual(reported.map((f) => f.found), [`foreign Change guid ${supplier} beside a Block`], 'the declared dependency is read from the fact');
});
