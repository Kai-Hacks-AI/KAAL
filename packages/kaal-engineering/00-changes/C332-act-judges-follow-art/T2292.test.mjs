// Case engineering/T2292 tests: engineering/F279
import assert from 'node:assert/strict';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const { judgeHoldWithEvidence } = await import(`${repo}/engineering/release-management/05-src/phase/judge-act.mjs`);
const A = { id: 'x/T2', path: 'T2.test.mjs', parked: false };
const evidence = { observed: { 'x/T2': 'GREEN' }, evidence: { revision: 'r', expectedRevision: 'r', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] }, integrity: { valid: true, source: 'run-report', problems: [] } } };
export const id = 'engineering/T2292';
export const tests = ['engineering/F279'];
export const title = 'a registered Case observed GREEN at ACT passes and is reported as a stale registration naming the Case';
export async function run() {
  const r = judgeHoldWithEvidence({ changes: [{ id: 'x/C2', applicable: [A] }], retros: [{ reflects: ['x/C2'] }], evidence, registered: [{ change: 'x/C2', list: { verdict: 'PASS', ids: ['x/T2'], findings: [] } }] });
  assert.equal(r.verdict, 'PASS', 'GREEN at ACT is successful delivery');
  assert.deepEqual(r.staleRegistrations?.map((s) => s.id), ['x/T2'], 'the remaining registration is reported as stale');
  assert.equal(r.refinement, undefined, 'the unexpected-GREEN refinement belongs to PLAN, not to ACT');
}
