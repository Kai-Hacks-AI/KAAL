// Case change/T7034 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7034';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: the judge is pure and the same for the same facts';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  const input = { phase: 'DO', before: s([e(1), e(2)]), after: s([e(2)]) };
  const copy = JSON.stringify(input);
  const a = judgePlannedRed(input);
  assert.deepEqual(judgePlannedRed(JSON.parse(copy)), a);
  assert.equal(JSON.stringify(input), copy, 'input changed');
  const bad = judgePlannedRed({ phase: 'DO', before: s([e(1)]), after: s([e(1), e(3), e(2)]) });
  const ids = bad.findings.map((f) => `${f.kind}:${f.entry}`);
  assert.deepEqual(ids, [...ids].sort(), 'findings are not sorted');
}
test(id, () => run());
