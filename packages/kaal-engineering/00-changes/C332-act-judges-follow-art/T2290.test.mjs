// Case engineering/T2290 tests: engineering/F279
import assert from 'node:assert/strict';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const { judgeHoldWithEvidence } = await import(`${repo}/engineering/release-management/05-src/phase/judge-act.mjs`);
const A = { id: 'x/T2', path: 'T2.test.mjs', parked: false }, B = { id: 'x/T3', path: 'T3.test.mjs', parked: false };
const evidence = { observed: { 'x/T2': 'GREEN', 'x/T3': 'GREEN' }, evidence: { revision: 'r', expectedRevision: 'r', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] }, integrity: { valid: true, source: 'run-report', problems: [] } } };
const judge = (registered, ev = evidence) => judgeHoldWithEvidence({ changes: [{ id: 'x/C2', applicable: [A, B] }], retros: [{ reflects: ['x/C2'] }], evidence: ev, registered });
export const id = 'engineering/T2290';
export const tests = ['engineering/F279'];
export const title = 'a registered Case that was not observed is UNKNOWN, a registered Case observed RED at ACT is a FAIL that names it as a registered planned RED left at ACT, and an execution that was not complete is UNKNOWN';
export async function run() {
  const list = (ids) => [{ change: 'x/C2', list: { verdict: 'PASS', ids, findings: [] } }];
  assert.equal(judge(list(['x/T9'])).verdict, 'UNKNOWN', 'a registered id that the observation does not list did not run');
  const red = judge(list(['x/T3']), { ...evidence, observed: { ...evidence.observed, 'x/T3': 'RED' } });
  assert.equal(red.verdict, 'FAIL');
  assert.match(red.message ?? '', /registered planned RED left at ACT/);
  assert.match(red.message ?? '', /x\/T3/);
  const partial = judge(list([]), { ...evidence, evidence: { ...evidence.evidence, execution: { complete: false, problems: ['a requested file did not run'] } } });
  assert.equal(partial.verdict, 'UNKNOWN', 'every Case observed GREEN is not a pass when the execution was not complete');
}
