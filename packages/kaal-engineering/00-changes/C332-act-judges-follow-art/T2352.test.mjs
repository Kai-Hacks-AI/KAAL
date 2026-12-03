// Case engineering/T2352 tests: engineering/F279
import assert from 'node:assert/strict';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const { judgeHoldWithEvidence } = await import(`${repo}/engineering/release-management/05-src/phase/judge-act.mjs`);
const A = { id: 'x/T2', path: 'T2.test.mjs', parked: false }, B = { id: 'x/T3', path: 'T3.test.mjs', parked: false };
const base = { revision: 'r', expectedRevision: 'r', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] } };
const observed = { 'x/T2': 'GREEN', 'x/T3': 'GREEN' };
const judge = (evidence) => judgeHoldWithEvidence({ changes: [{ id: 'x/C2', applicable: [A, B] }], retros: [{ reflects: ['x/C2'] }], evidence: { observed, evidence }, registered: [{ change: 'x/C2', list: { verdict: 'PASS', ids: [], findings: [] } }] });
export const id = 'engineering/T2352';
export const tests = ['engineering/F279'];
export const title = 'every Case GREEN with matching revision and catalog and complete execution is UNKNOWN when the integrity evidence is absent or invalid, and PASS only with explicit valid integrity';
export async function run() {
  const valid = { valid: true, source: 'run-report', problems: [] };
  assert.equal(judge({ ...base, integrity: valid }).verdict, 'PASS', 'complete execution and valid integrity pass');
  assert.equal(judge({ ...base }).verdict, 'UNKNOWN', 'absent integrity evidence is UNKNOWN, never PASS');
  assert.equal(judge({ ...base, integrity: { valid: false, source: 'run-report', problems: ['the report does not match the files asked'] } }).verdict, 'UNKNOWN', 'invalid integrity evidence is UNKNOWN');
  assert.equal(judge({ ...base, integrity: { source: 'run-report', problems: [] } }).verdict, 'UNKNOWN', 'integrity that does not say valid is UNKNOWN');
}
