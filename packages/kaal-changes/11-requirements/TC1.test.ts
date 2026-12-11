/*---
id: TC1
guid: 3160b5f0-7416-4bd6-bc05-7432b567073f
verifies: [0a79075c-58bd-4d89-a13b-a80cbc8a1533]
---*/
// Change ids are CHG<n>, gap ids GAP<n> and block ids BLK<n>; any other id or Change folder is flagged.
// Verified through the documented public check (REQ8), never its internals. RED at this PLAN until the check exists. Fixtures are built at run time.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import * as publicCheck from '../13-source/skills/kaal-changes/libs/check.ts';

const md = (id: string) => `---\nid: ${id}\nguid: ${randomUUID()}\n---\n`;
function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'tc1-'));
  for (const [f, id] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), md(id)); }
  return root;
}
// REQ7 findings through the documented public check: the facts whose found differs from what the rule expects.
const k8 = (p: string): string[] => publicCheck.check(p).filter((f) => f.rule === 'REQ7' && f.found !== f.expected).map((f) => `${f.element}: ${f.found}`);

test('TC1: CHG<n>, GAP<n> and BLK<n> ids are not flagged', () => {
  assert.deepEqual(k8(pkg({ '02-changes/CHG1/plan.md': 'CHG1', '02-changes/CHG1/gaps/GAP1-a.md': 'GAP1', '02-changes/CHG1/blocks/BLK1-b.md': 'BLK1' })), []);
});

test('TC1: the old ids and a file name that does not start with the id are flagged', () => {
  assert.equal(k8(pkg({ '02-changes/C1/plan.md': 'C1' })).length, 1, 'a Change with the old id C1 and folder C1 is flagged');
  assert.equal(k8(pkg({ '02-changes/CHG1/gaps/G1-a.md': 'G1' })).length, 1, 'G1 is flagged');
  assert.equal(k8(pkg({ '02-changes/CHG1/blocks/B1-b.md': 'B1' })).length, 1, 'B1 is flagged');
  assert.equal(k8(pkg({ '02-changes/C1/plan.md': 'CHG1' })).length, 1, 'a valid Change id in an incorrectly named folder is flagged');
  assert.equal(k8(pkg({ '02-changes/CHG2/plan.md': 'CHG1' })).length, 1, 'a Change id that does not match its folder is flagged');
  assert.equal(k8(pkg({ '02-changes/CHG1/gaps/other.md': 'GAP1' })).length, 1, 'a file name that does not start with the id is flagged');
});
