// Case change/T7031 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7031';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: a commit that changes more than one entry is many-in-one-commit';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  const ok = judgeSteps({ phase: 'PLAN', steps: [s([e(1)]), s([e(1), e(2)])], before: null });
  assert.equal(ok.verdict, 'PASS');
  const bad = judgeSteps({ phase: 'PLAN', steps: [s([e(1), e(2)])], before: null });
  assert.deepEqual(kinds(bad), ['many-in-one-commit']);
  const bad2 = judgeSteps({ phase: 'DO', before: s([e(1), e(2), e(3)]), steps: [s([e(3)])] });
  assert.deepEqual(kinds(bad2), ['many-in-one-commit']);
}
test(id, () => run());
