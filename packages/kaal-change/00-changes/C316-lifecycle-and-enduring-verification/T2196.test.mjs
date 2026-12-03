// Case change/T2196 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure, judgeCollectorCompletion } from '../../lib/closure.mjs';
export const id = 'change/T2196';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'Collector completed needs a Collector record with a complete non-empty obligation list, every Change ACT completed and resolved evidence; empty or incomplete lists and a missing record are UNKNOWN';
const OB = ['enduring-verified', 'records-kept', 'register-empty'];
const names = ['act.md', 'evidence.md', 'planned-red.json'];
const ev = (o) => ({ obligation: o, evidence: ['evidence.md'] });
const change = (id, obligations) => ({ id, folder: { names, records: { 'act.md': { obligations }, 'evidence.md': { results: { T1: 'pass' } }, 'planned-red.json': { entries: [] } } } });
const good = [change('C1', OB.map(ev)), change('C2', OB.map(ev))];
const rec = (o) => ({ changes: ['C1', 'C2'], required: ['sync-ready'], obligations: o });
export function run() {
  const all = judgeCollectorCompletion({ collector: rec([{ obligation: 'sync-ready', evidence: ['evidence.md'] }]), changes: good, collectorNames: ['evidence.md'] });
  assert.equal(all.verdict, 'PASS');
  assert.equal(all.collectorCompleted, true);
  const cases = [
    judgeCollectorCompletion({ changes: good }),
    judgeCollectorCompletion({ collector: rec([]), changes: good, collectorNames: ['evidence.md'] }),
    judgeCollectorCompletion({ collector: { changes: ['C1', 'C2'], obligations: [] }, changes: good }),
    judgeCollectorCompletion({ collector: rec([{ obligation: 'sync-ready', evidence: [] }]), changes: good, collectorNames: ['evidence.md'] }),
    judgeCollectorCompletion({ collector: rec([{ obligation: 'sync-ready', evidence: ['evidence.md'] }]), changes: [good[0], change('C2', [])], collectorNames: ['evidence.md'] }),
    judgeCollectorCompletion({ collector: rec([{ obligation: 'sync-ready', evidence: ['evidence.md'] }]), changes: [good[0]], collectorNames: ['evidence.md'] }),
  ];
  for (const r of cases) { assert.equal(r.verdict, 'UNKNOWN'); assert.notEqual(r.collectorCompleted, true); }
  assert.ok(/Collector record/.test(cases[0].message));
  assert.equal(judgeClosure(good[0]).applies, false, 'a Change with ACT completed is cold');
}
test(id, () => run());
