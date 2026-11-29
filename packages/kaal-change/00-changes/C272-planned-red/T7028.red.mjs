// Case change/T7028 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7028';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: a DO removes or removes nothing, an addition or change is a finding';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  assert.equal(judgePlannedRed({ phase: 'DO', before: s([e(1), e(2)]), after: s([e(2)]) }).verdict, 'PASS');
  assert.deepEqual(kinds(judgePlannedRed({ phase: 'DO', before: s([e(1)]), after: s([e(1), e(2)]) })), ['added-entry']);
  assert.equal(judgePlannedRed({ phase: 'DO', before: s([e(1)]), after: s([e(1)]) }).verdict, 'PASS', 'a no-op is legitimate');
  assert.equal(judgePlannedRed({ phase: 'DO', before: null, after: null }).verdict, 'PASS');
  assert.deepEqual(kinds(judgePlannedRed({ phase: 'DO', before: s([e(1)]), after: s([{ ...e(1), reference: 'z' }]) })), ['changed-entry']);
}
test(id, () => run());
