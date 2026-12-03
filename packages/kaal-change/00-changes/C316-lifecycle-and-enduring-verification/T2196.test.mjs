// Case change/T2196 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure, judgeCollectorCompletion } from '../../lib/closure.mjs';
export const id = 'change/T2196';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'Collector completed needs every Change ACT completed plus the Collector record; ACT completed alone is not sufficient and a missing Collector record is UNKNOWN naming it';
const act = { enduringVerified: true, recordsKept: true, plannedRedEmpty: true };
const change = (id, a) => ({ id, folder: { names: ['act.md'], records: { 'act.md': a } } });
export function run() {
  const all = judgeCollectorCompletion({ collector: { changes: ['C1', 'C2'], obligations: [] }, changes: [change('C1', act), change('C2', act)] });
  assert.equal(all.verdict, 'PASS');
  assert.equal(all.collectorCompleted, true);
  const one = judgeCollectorCompletion({ collector: { changes: ['C1', 'C2'], obligations: [] }, changes: [change('C1', act), change('C2', {})] });
  assert.notEqual(one.collectorCompleted, true);
  const norec = judgeCollectorCompletion({ changes: [change('C1', act)] });
  assert.equal(norec.verdict, 'UNKNOWN');
  assert.ok(/Collector record/.test(norec.message));
  assert.equal(judgeClosure({ folder: change('C1', act).folder }).applies, false, 'a Change with ACT completed is cold');
}
test(id, () => run());
