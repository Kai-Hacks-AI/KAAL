// Case change/T7027 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7027';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: a PLAN and a PLAN amendment add or add nothing, a removal or change is a finding';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  for (const phase of ['PLAN', 'PLAN-amendment']) {
    assert.equal(judgePlannedRed({ phase, before: s([e(1)]), after: s([e(1), e(2)]) }).verdict, 'PASS');
    assert.deepEqual(kinds(judgePlannedRed({ phase, before: s([e(1), e(2)]), after: s([e(1)]) })), ['removed-entry']);
    assert.deepEqual(kinds(judgePlannedRed({ phase, before: s([e(1)]), after: s([{ ...e(1), reference: 'z' }, e(2)]) })), ['changed-entry']);
    assert.equal(judgePlannedRed({ phase, before: s([e(1)]), after: s([e(1)]) }).verdict, 'PASS', 'a no-op is legitimate');
    assert.equal(judgePlannedRed({ phase, before: null, after: null }).verdict, 'PASS');
  }
}
test(id, () => run());
