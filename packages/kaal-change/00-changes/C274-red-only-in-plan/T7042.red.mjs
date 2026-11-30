// Case change/T7042 tests: change/G26
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T7042';
export const tests = ['change/G26'];
export const closes = ['change/G26'];
export const title = 'red added: removal, no change and an empty file are not findings in any phase';
const KINDS = { planned: 'kaal-change/planned-red@1', regression: 'kaal-change/regression-red@1' };
const list = (kind, ids = []) => ({ schema: KINDS[kind], entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C274' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  for (const kind of Object.keys(KINDS)) for (const phase of ['PLAN', 'DO', 'ACT', 'HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']) {
    assert.equal(judgeRedAdded({ kind, phase, before: list(kind, [1, 2]), after: list(kind, [2]) }).verdict, 'PASS', 'removal');
    assert.equal(judgeRedAdded({ kind, phase, before: list(kind, [1]), after: list(kind, [1]) }).verdict, 'PASS', 'no change');
    assert.equal(judgeRedAdded({ kind, phase, before: null, after: null }).verdict, 'PASS', 'absent');
    assert.equal(judgeRedAdded({ kind, phase, before: null, after: list(kind, []) }).verdict, 'PASS', 'an empty file adds nothing');
  }
}
test(id, () => run());
