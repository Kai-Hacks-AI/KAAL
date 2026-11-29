// Case controls/T1747 tests: controls/F242
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const ADAPTER = join(repo, 'packages/kaal-engineering/13-source/controls/ratchet-step.mjs');
export const id = 'controls/T1747';
export const tests = ['controls/F242'];
export const title = 'the ratchet-step adapter takes the Changes of a step from the changed paths only, hands the library the base and head text, and gives the library\'s verdict: unchanged is PASS, a shrink carried by its Change is PASS progress, growth, a missing, rewritten or mismatched line and a line without its Change are FAIL, anything unreadable is UNKNOWN';
// An enduring Case: it holds for every ratchet that adopts the adapter, over made-up files, never over a ratchet's current contents.
export async function run() {
  assert.ok(existsSync(ADAPTER), 'packages/kaal-engineering/13-source/controls/ratchet-step.mjs is absent');
  const { carriedChanges, ratchetStep } = await import(pathToFileURL(ADAPTER).href);
  const root = 'engineering/x/00-changes', capability = 'x';
  const exists = (id) => id === 'x/C2' || id === 'x/C1';
  // 1. The Changes come from the paths, once each, namespaced, only under the root.
  assert.deepEqual(carriedChanges({ paths: [`${root}/C2-a/change.md`, `${root}/C2-a/act.md`, 'engineering/y/00-changes/C9-z/change.md', 'README.md'], root, capability, exists }), [{ id: 'x/C2', exists: true }], 'one Change, once, from its own root');
  assert.deepEqual(carriedChanges({ paths: [`${root}/C3-a/change.md`], root, capability, exists }), [{ id: 'x/C3', exists: false }], 'a Change the caller does not know is carried as not existing');
  assert.deepEqual(carriedChanges({ paths: ['a.md'], root, capability, exists }), [], 'no path under the root carries no Change');
  assert.deepEqual(carriedChanges({ paths: [`${root}/C2-a/change.md`], root, capability }), [{ id: 'x/C2', exists: false }], 'no answer from the caller is not existing, and never a throw');
  // 2. The steps, over made-up files.
  const window = { from: '2026-11-01T00:00Z', to: '2026-12-31T00:00Z' };
  const line = (o) => JSON.stringify({ at: '2026-11-25T12:48Z', change: 'x/C1', from: null, to: 3, removed: [], ...o });
  const adopted = { baseline: JSON.stringify(['a', 'b', 'c']), history: `${line({})}\n` };
  const step = (base, head, paths = []) => ratchetStep({ base, head, paths, root, capability, exists, window });
  assert.deepEqual(step(adopted, adopted), { verdict: 'PASS', step: 'unchanged' }, 'nothing changed is PASS unchanged');
  const shrunk = { baseline: JSON.stringify(['a', 'b']), history: `${line({})}\n${line({ at: '2026-11-26T09:00Z', change: 'x/C2', from: 3, to: 2, removed: ['c'] })}\n` };
  const ok = step(adopted, shrunk, [`${root}/C2-a/change.md`]);
  assert.equal(ok.verdict, 'PASS'); assert.equal(ok.step, 'progress');
  assert.equal(step(adopted, { baseline: shrunk.baseline, history: adopted.history }, [`${root}/C2-a/change.md`]).verdict, 'FAIL', 'a shrink without its history line is refused');
  assert.equal(step(adopted, { baseline: JSON.stringify(['a', 'b', 'c', 'd']), history: adopted.history }, [`${root}/C2-a/change.md`]).verdict, 'FAIL', 'growth is refused');
  assert.equal(step(adopted, shrunk, [`${root}/C1-a/change.md`]).verdict, 'FAIL', 'a line that names another Change than the one carried is refused');
  assert.equal(step(adopted, shrunk, []).verdict, 'UNKNOWN', 'a step that carries no Change cannot be judged');
  assert.equal(step(adopted, { baseline: '{', history: '' }, [`${root}/C2-a/change.md`]).verdict, 'UNKNOWN', 'an unreadable head is unknown, never a pass');
  assert.equal(step({ baseline: null, history: null }, { baseline: null, history: null }).verdict, 'PASS', 'no ratchet on either side is nothing to judge');
  // 3. The whole life, through the adapter: adoption, retirement, and the rejection of a rewritten or early-ended history.
  const c1 = [`${root}/C1-a/change.md`], c2 = [`${root}/C2-a/change.md`];
  const first = line({ to: 1 });
  const adoption = step({ baseline: null, history: null }, { baseline: JSON.stringify(['a']), history: `${first}\n` }, c1);
  assert.equal(adoption.verdict, 'PASS'); assert.equal(adoption.step, 'adoption', 'a ratchet with no base is adopted by one line and its Change');
  assert.equal(step({ baseline: null, history: null }, { baseline: JSON.stringify(['a']), history: '' }, c1).verdict, 'FAIL', 'an adoption without its line is refused');
  assert.equal(step({ baseline: null, history: null }, { baseline: JSON.stringify(['a']), history: `${first}\n` }, c2).verdict, 'FAIL', 'an adoption whose line names another Change is refused');
  const paid = `${first}\n${line({ at: '2026-11-26T09:00Z', change: 'x/C2', from: 1, to: 0, removed: ['a'] })}\n`;
  const retired = step({ baseline: JSON.stringify([]), history: paid }, { baseline: null, history: paid }, c2);
  assert.equal(retired.verdict, 'PASS'); assert.equal(retired.step, 'retirement', 'an empty baseline whose history ends at zero retires, and the history stays');
  assert.equal(step({ baseline: JSON.stringify(['a']), history: `${first}\n` }, { baseline: null, history: `${first}\n` }, c2).verdict, 'FAIL', 'a ratchet that still has allowances cannot retire');
  assert.equal(step({ baseline: JSON.stringify([]), history: paid }, { baseline: null, history: '' }, c2).verdict, 'FAIL', 'a retirement that drops the history is refused');
  const rewritten = `${line({ to: 3, at: '2026-11-20T10:00Z' })}\n${line({ at: '2026-11-26T09:00Z', change: 'x/C2', from: 3, to: 2, removed: ['c'] })}\n`;
  assert.equal(step(adopted, { baseline: shrunk.baseline, history: rewritten }, c2).verdict, 'FAIL', 'a history whose earlier line was changed is refused');
  assert.equal(step(adopted, { baseline: '[]', history: '' }, c2).verdict, 'FAIL', 'a history that was removed is refused');
}
