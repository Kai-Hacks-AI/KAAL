// Case change/T7032 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7032';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: an abandoned Change may empty the list in one step, otherwise the step is a finding';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  const before = s([e(1), e(2), e(3)]);
  assert.equal(judgePlannedRed({ phase: 'DO', before, after: s([]), abandoned: true }).verdict, 'PASS');
  assert.equal(judgeSteps({ phase: 'DO', before, steps: [s([])], abandoned: true }).verdict, 'PASS');
  assert.deepEqual(kinds(judgeSteps({ phase: 'DO', before, steps: [s([])] })), ['many-in-one-commit']);
  assert.deepEqual(kinds(judgePlannedRed({ phase: 'DO', before, after: s([e(1)]), abandoned: true })), ['not-emptied']);
}
test(id, () => run());
