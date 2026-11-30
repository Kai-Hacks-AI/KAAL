// Case change/T7040 tests: change/G26
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T7040';
export const tests = ['change/G26'];
export const closes = ['change/G26'];
export const title = 'red added: a PLAN and a PLAN amendment may add to either kind, and no change passes';
const KINDS = { planned: 'kaal-change/planned-red@1', regression: 'kaal-change/regression-red@1' };
const list = (kind, ids = []) => ({ schema: KINDS[kind], entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C274' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  for (const kind of Object.keys(KINDS)) for (const phase of ['PLAN', 'PLAN-amendment']) {
    const r = judgeRedAdded({ kind, phase, before: list(kind, [1]), after: list(kind, [1, 2]) });
    assert.equal(r.verdict, 'PASS', kind + phase);
    assert.deepEqual(r.findings, []);
    assert.equal(r.applies, true);
    assert.equal(judgeRedAdded({ kind, phase, before: null, after: list(kind, [1]) }).verdict, 'PASS');
    assert.equal(judgeRedAdded({ kind, phase, before: list(kind, [1]), after: list(kind, [1]) }).verdict, 'PASS');
  }
}
test(id, () => run());
