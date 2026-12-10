/*---
id: TC8
guid: 9ab691c7-7a78-4ec1-98c5-cf30316682a8
verifies: [4aefddc9-28ff-4649-93d4-670f885af818]
---*/
// The documented public listing reports the open Changes of a package as facts and nothing else (REQ9).
// RED at this PLAN until the listing exists. Fixtures are built at run time. It runs no other Case and reads no report.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const md = (id: string, guid = randomUUID()) => `---\nid: ${id}\nguid: ${guid}\n---\n`;
function pkg(files: Record<string, [string, string]>): string {
  const root = mkdtempSync(join(tmpdir(), 'tc8-'));
  for (const [f, [id, guid]] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), md(id, guid)); }
  return root;
}
async function list(root: string): Promise<any[]> {
  const mod: any = await import('./open.ts');
  assert.equal(typeof mod.openChanges, 'function', 'the package exposes openChanges');
  return mod.openChanges(root);
}

test('TC8: an open Change is reported with its id, guid, folder and the guids of its gaps and blocks', async () => {
  const [c, g, b] = [randomUUID(), randomUUID(), randomUUID()];
  const open = await list(pkg({ '02-changes/CHG1/plan.md': ['CHG1', c], '02-changes/CHG1/gaps/GAP1-a.md': ['GAP1', g], '02-changes/CHG1/blocks/BLK1-b.md': ['BLK1', b] }));
  assert.deepEqual(open, [{ id: 'CHG1', guid: c, folder: '02-changes/CHG1', gaps: [g], blocks: [b] }]);
});

test('TC8: the Changes are sorted by id and a Change without gaps or blocks is still open', async () => {
  const open = await list(pkg({ '02-changes/CHG2/plan.md': ['CHG2', randomUUID()], '02-changes/CHG1/plan.md': ['CHG1', randomUUID()] }));
  assert.deepEqual(open.map((c) => c.id), ['CHG1', 'CHG2']);
  assert.deepEqual(open.map((c) => [c.gaps, c.blocks]), [[[], []], [[], []]]);
});

test('TC8: a package without a Change yields an empty list', async () => {
  assert.deepEqual(await list(pkg({ '11-requirements/REQ1.md': ['REQ1', randomUUID()] })), []);
});

test('TC8: a Change whose id does not follow REQ7 is listed by the id found', async () => {
  const open = await list(pkg({ '02-changes/C1/plan.md': ['C1', randomUUID()] }));
  assert.deepEqual(open.map((c) => c.id), ['C1']);
});

test('TC8: the listing carries no verdict, status or phase', async () => {
  const open = await list(pkg({ '02-changes/CHG1/plan.md': ['CHG1', randomUUID()] }));
  assert.deepEqual(Object.keys(open[0]).sort(), ['blocks', 'folder', 'gaps', 'guid', 'id']);
});
