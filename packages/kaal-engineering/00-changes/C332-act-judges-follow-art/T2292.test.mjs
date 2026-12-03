// Case engineering/T2292 tests: engineering/F279
import assert from 'node:assert/strict';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const { judgeHoldWithEvidence } = await import(`${repo}/engineering/release-management/05-src/phase/judge-act.mjs`);
const A = { id: 'x/T2', path: 'T2.test.mjs', parked: false };
const evidence = { observed: { 'x/T2': 'GREEN' }, evidence: { revision: 'r', expectedRevision: 'r', catalog: { complete: true, findings: [], unobservable: [] } } };
export const id = 'engineering/T2292';
export const tests = ['engineering/F279'];
export const title = 'a registered planned RED observed GREEN at ACT stays PASS and is reported as a refinement signal naming the Case and the five causes';
export async function run() {
  const r = judgeHoldWithEvidence({ changes: [{ id: 'x/C2', applicable: [A] }], retros: [{ reflects: ['x/C2'] }], evidence, registered: [{ change: 'x/C2', list: { verdict: 'PASS', ids: ['x/T2'], findings: [] } }] });
  assert.equal(r.verdict, 'PASS', 'an unexpected GREEN is not a failure');
  assert.ok(Array.isArray(r.refinement) && r.refinement.length === 1 && r.refinement[0].id === 'x/T2', 'the Case is named');
  for (const cause of ['formalization', 'retrieved', 'overlap', 'weak', 'not executed']) assert.ok(r.refinement[0].causes.some((c) => c.includes(cause)), `the cause ${cause} is listed`);
}
