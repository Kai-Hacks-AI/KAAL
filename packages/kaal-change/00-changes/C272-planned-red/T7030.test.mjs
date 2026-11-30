// Case change/T7030 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7030';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: a Hotfix, WIRE, Promotion or SYNC that changes the file is register-changed';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  for (const phase of ['HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']) {
    assert.equal(judgePlannedRed({ phase, before: s([e(1)]), after: s([e(1)]) }).verdict, 'PASS');
    assert.equal(judgePlannedRed({ phase, before: null, after: null }).verdict, 'PASS');
    assert.deepEqual(kinds(judgePlannedRed({ phase, before: null, after: s([e(1)]) })), ['register-changed']);
    for (const [b, a] of [[null, s([])], [s([]), null]]) assert.deepEqual(kinds(judgePlannedRed({ phase, before: b, after: a })), ['register-changed'], 'the file is neither created nor deleted');
    assert.deepEqual(kinds(judgePlannedRed({ phase, before: s([e(1)]), after: s([]) })), ['register-changed']);
  }
}
test(id, () => run());
