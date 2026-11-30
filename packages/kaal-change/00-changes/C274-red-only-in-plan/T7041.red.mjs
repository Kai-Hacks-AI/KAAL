// Case change/T7041 tests: change/G26
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T7041';
export const tests = ['change/G26'];
export const closes = ['change/G26'];
export const title = 'red added: a DO, ACT, Hotfix, WIRE, Promotion or SYNC that adds an entry is added-outside-plan';
const KINDS = { planned: 'kaal-change/planned-red@1', regression: 'kaal-change/regression-red@1' };
const list = (kind, ids = []) => ({ schema: KINDS[kind], entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C274' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  for (const kind of Object.keys(KINDS)) for (const phase of ['DO', 'ACT', 'HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']) {
    const grown = judgeRedAdded({ kind, phase, before: list(kind, [1]), after: list(kind, [1, 2]) });
    assert.equal(grown.verdict, 'FAIL', kind + phase);
    assert.deepEqual(kinds(grown), ['added-outside-plan']);
    assert.match(grown.message, new RegExp(kind));
    assert.match(grown.message, /T2/);
    const created = judgeRedAdded({ kind, phase, before: null, after: list(kind, [1]) });
    assert.deepEqual(kinds(created), ['added-outside-plan'], 'a new file with entries is growth');
  }
}
test(id, () => run());
