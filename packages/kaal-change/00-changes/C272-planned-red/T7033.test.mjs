// Case change/T7033 tests: change/G24
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed, judgeSteps } from '../../lib/planned-red.mjs';
export const id = 'change/T7033';
export const tests = ['change/G24'];
export const closes = ['change/G24'];
export const title = 'planned-red: a phase not given or not known, or a list that is not an array, is UNKNOWN';
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C272' });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const s = (entries) => ({ schema: 'kaal-change/planned-red@1', entries });
  for (const phase of [undefined, '', 'LAUNCH', 7]) assert.equal(judgePlannedRed({ phase, before: s([]), after: s([]) }).verdict, 'UNKNOWN');
  assert.equal(judgePlannedRed({ phase: 'DO', before: { schema: 'kaal-change/planned-red@1', entries: 'x' }, after: s([]) }).verdict, 'UNKNOWN');
  assert.equal(judgePlannedRed().verdict, 'UNKNOWN');
  // no steps is a legitimate no-op, but only with valid facts
  assert.equal(judgeSteps({ phase: 'DO', before: s([e(1)]), steps: [] }).verdict, 'PASS');
  for (const bad of [{ phase: undefined, before: null }, { phase: 'LAUNCH', before: null }, { phase: 'DO', before: { schema: 'x', entries: [] } }, { phase: 'DO', before: null, steps: 'x' }]) assert.equal(judgeSteps({ steps: [], ...bad }).verdict, 'UNKNOWN');
  assert.equal(judgeSteps().verdict, 'UNKNOWN');
}
test(id, () => run());
