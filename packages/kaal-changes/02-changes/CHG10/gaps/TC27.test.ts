/*---
id: TC27
guid: 598e7a0f-b44e-495a-a9cd-e02d46b6afb5
verifies: [c47a255a-d7bd-41a7-ac5e-0b8999b8056f]
---*/
// Change Test Case of CHG10: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the check reports the Gap of another capability that a Block names, as written and unresolved, and a Test Case that names a guid outside its package, where it reported nothing before.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../../../13-source/skills/kaal-changes/libs/check.ts';

function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }

test('TC27: a Block that names the supplier Gap is reported with that guid as written, and a Test Case that names the supplier Change is reported as outside the package', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc27-'));
  const [c, b, supplierGap, supplierChange] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  put(root, '02-changes/CHG1/change.md', `---\nid: CHG1\nguid: ${c}\n---\n`);
  put(root, '02-changes/CHG1/plan.md', `---\nid: PLN1\nguid: ${randomUUID()}\n---\n`);
  put(root, '02-changes/CHG1/blocks/BLK1-b.md', `---\nid: BLK1\nguid: ${b}\ngap: ${supplierGap}\n---\n`);
  put(root, '02-changes/CHG1/blocks/TCb.test.ts', `/*---\nid: TCb\nguid: ${randomUUID()}\nverifies: [${b}, ${supplierChange}]\n---*/\n`);
  const reported = check(root).filter((f) => (f.rule as string) === 'REQ19');
  assert.deepEqual(reported.map((f) => f.found).sort(), [`foreign Gap guid ${supplierGap} referenced by a Block`, `guid outside the package ${supplierChange}`].sort());
});
