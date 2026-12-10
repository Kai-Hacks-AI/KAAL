/*---
id: TC8
guid: 9ab691c7-7a78-4ec1-98c5-cf30316682a8
verifies: [4aefddc9-28ff-4649-93d4-670f885af818]
---*/
// The documented public listing reports the open Changes of a package (REQ9): delivery is derived from the delivereds of the Test Cases that verify a Change, never declared.
// RED at this PLAN until the listing exists. Fixtures are built at run time. It runs no other Test Case; the Observer reports are fixtures it writes.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
const tc = (guid: string, verifies: string[]) => `/*---\nid: TC${guid.slice(0, 4)}\nguid: ${guid}\nverifies: [${verifies.join(', ')}]\n---*/\n`;
function put(root: string, f: string, text: string) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
// CHG1 has one gap that targets REQ1, one block, a change Test Case on the gap and a target Test Case on REQ1.
function fixture() {
  const [c, g, b, req, caseGap, caseTarget, caseBlock] = Array.from({ length: 7 }, () => randomUUID());
  const root = mkdtempSync(join(tmpdir(), 'tc8-'));
  put(root, '11-requirements/REQ1.md', meta('REQ1', req));
  put(root, '02-changes/CHG1/plan.md', meta('CHG1', c));
  put(root, '02-changes/CHG1/gaps/GAP1-a.md', meta('GAP1', g, `targets: [${req}]\n`));
  put(root, '02-changes/CHG1/blocks/BLK1-b.md', meta('BLK1', b));
  put(root, '02-changes/CHG1/gaps/TCa.test.ts', tc(caseGap, [g]));
  put(root, '11-requirements/TCt.test.ts', tc(caseTarget, [req]));
  put(root, '02-changes/CHG1/blocks/TCb.test.ts', tc(caseBlock, [b]));
  return { root, c, g, b, cases: [caseGap, caseTarget, caseBlock] };
}
function report(root: string, delivereds: Record<string, string>, over: Record<string, unknown> = {}): string {
  const path = join(root, 'report.json');
  writeFileSync(path, JSON.stringify({ schema: 'kaal-tests/observer@1', complete: true, execution: Object.fromEntries(Object.keys(delivereds).map((k) => [k, 'succeeded'])), cases: delivereds, ...over }));
  return path;
}
async function all(root: string, reportPath?: string): Promise<any[]> {
  const mod: any = await import('../13-source/skills/kaal-changes/libs/open.ts');
  assert.equal(typeof mod.changes, 'function', 'the package exposes changes');
  return mod.changes(root, reportPath);
}
async function list(root: string, reportPath?: string): Promise<any[]> {
  const mod: any = await import('../13-source/skills/kaal-changes/libs/open.ts');
  assert.equal(typeof mod.openChanges, 'function', 'the package exposes openChanges');
  return mod.openChanges(root, reportPath);
}
const green = (ids: string[]) => Object.fromEntries(ids.map((i) => [i, 'GREEN']));

test('TC8: without a report a Change is open and UNKNOWN, with its id, folder, gaps and verifying Test Cases, and a Block is no part of the listing', async () => {
  const f = fixture();
  const open = await list(f.root);
  assert.equal(open.length, 1);
  assert.deepEqual(Object.keys(open[0]).sort(), ['cases', 'delivered', 'folder', 'gaps', 'guid', 'id', 'release']);
  assert.deepEqual([open[0].id, open[0].guid, open[0].folder, open[0].gaps, open[0].delivered], ['CHG1', f.c, '02-changes/CHG1', [f.g], 'UNKNOWN']);
  assert.deepEqual([...open[0].cases].sort(), [...f.cases.slice(0, 2)].sort(), 'the change Test Case and the target Test Case of the gap verify the Change; the Test Case of the Block does not');
});

test('TC8: a Change is delivered (GREEN), and left out of the open list, only when every verifying Test Case is GREEN', async () => {
  const f = fixture();
  const rep = report(f.root, green(f.cases));
  assert.deepEqual(await list(f.root, rep), []);
  assert.deepEqual((await all(f.root, rep)).map((c) => [c.id, c.delivered]), [['CHG1', 'GREEN']], 'changes still lists it, as delivered');
});

test('TC8: the release a Change targets is the opaque pointer of its record, or null', async () => {
  const f = fixture();
  assert.equal((await all(f.root))[0].release, null);
  const release = 'anything the consumer wrote';
  put(f.root, '02-changes/CHG1/change.md', meta('CHG1', f.c, `release: ${release}\n`));
  assert.equal((await all(f.root))[0].release, release);
});

test('TC8: one Test Case not GREEN keeps the Change open: RED is RED, UNKNOWN is UNKNOWN, a Test Case missing from a complete report is UNKNOWN, never RED', async () => {
  const f = fixture();
  assert.equal((await list(f.root, report(f.root, { ...green(f.cases), [f.cases[1]]: 'RED' })))[0].delivered, 'RED');
  assert.equal((await list(f.root, report(f.root, { ...green(f.cases), [f.cases[1]]: 'UNKNOWN' })))[0].delivered, 'UNKNOWN');
  assert.equal((await list(f.root, report(f.root, green(f.cases.slice(0, 1)))))[0].delivered, 'UNKNOWN', 'a verifying Test Case absent from a complete report is missing evidence');
});

test('TC8: absent, incomplete or failed evidence never delivers a Change', async () => {
  const f = fixture();
  assert.equal((await list(f.root, join(f.root, 'missing.json')))[0].delivered, 'UNKNOWN');
  assert.equal((await list(f.root, report(f.root, green(f.cases), { complete: false })))[0].delivered, 'UNKNOWN');
  assert.equal((await list(f.root, report(f.root, green(f.cases), { schema: 'other' })))[0].delivered, 'UNKNOWN');
  assert.equal((await list(f.root, report(f.root, green(f.cases), { execution: Object.fromEntries(f.cases.map((i) => [i, 'failed'])) })))[0].delivered, 'UNKNOWN');
});

test('TC8: a Change that no Test Case verifies is UNKNOWN and stays open, however the folder looks', async () => {
  const root = mkdtempSync(join(tmpdir(), 'tc8-'));
  put(root, '02-changes/CHG2/plan.md', meta('CHG2', randomUUID()));
  const open = await list(root, report(root, {}));
  assert.deepEqual(open.map((c) => [c.id, c.cases, c.delivered]), [['CHG2', [], 'UNKNOWN']]);
});

test('TC8: Changes are sorted by id, a package without a Change yields an empty list, and a legacy id is listed as found', async () => {
  const root = mkdtempSync(join(tmpdir(), 'tc8-'));
  put(root, '02-changes/CHG2/plan.md', meta('CHG2', randomUUID()));
  put(root, '02-changes/C1/plan.md', meta('C1', randomUUID()));
  assert.deepEqual((await list(root)).map((c) => c.id), ['C1', 'CHG2']);
  assert.deepEqual(await list(mkdtempSync(join(tmpdir(), 'tc8-'))), []);
});

test('TC8: a Change is delivered when all its Gaps are GREEN: a Block and its Test Case take no part, and a Change with no Gap is never delivered', async () => {
  // the Test Case of the Block is absent, then RED: the Change is delivered all the same, the Block is PLANS'
  const f = fixture();
  rmSync(join(f.root, '02-changes/CHG1/blocks/TCb.test.ts'));
  assert.deepEqual(await list(f.root, report(f.root, green(f.cases.slice(0, 2)))), [], 'a Block without a Test Case does not hold the Change back');
  const withBlock = fixture();
  assert.deepEqual(await list(withBlock.root, report(withBlock.root, { ...green(withBlock.cases), [withBlock.cases[2]]: 'RED' })), [], 'a RED Test Case of a Block is not a failure of the Change');
  // no Gap, no Change: everything else GREEN and the Change is still UNKNOWN
  const noGap = fixture();
  rmSync(join(noGap.root, '02-changes/CHG1/gaps/GAP1-a.md'));
  rmSync(join(noGap.root, '02-changes/CHG1/gaps/TCa.test.ts'));
  assert.equal((await list(noGap.root, report(noGap.root, green(noGap.cases))))[0].delivered, 'UNKNOWN', 'a Change that closes no Gap is not delivered');
});

test('TC8: a gap that no Test Case covers is UNKNOWN even when every other Test Case is GREEN, and a Test Case on a gap target covers the gap', async () => {
  // the gap loses both its change Test Case and its target Test Case
  const noGap = fixture();
  rmSync(join(noGap.root, '02-changes/CHG1/gaps/TCa.test.ts'));
  rmSync(join(noGap.root, '11-requirements/TCt.test.ts'));
  assert.equal((await list(noGap.root, report(noGap.root, green(noGap.cases))))[0].delivered, 'UNKNOWN', 'an uncovered gap is missing evidence');
  // the gap is covered by the Test Case of its target alone
  const viaTarget = fixture();
  rmSync(join(viaTarget.root, '02-changes/CHG1/gaps/TCa.test.ts'));
  assert.deepEqual(await list(viaTarget.root, report(viaTarget.root, green(viaTarget.cases))), [], 'the target Test Case covers the gap');
  // an observed RED stays RED
  const red = fixture();
  assert.equal((await list(red.root, report(red.root, { ...green(red.cases), [red.cases[1]]: 'RED' })))[0].delivered, 'RED');
});
