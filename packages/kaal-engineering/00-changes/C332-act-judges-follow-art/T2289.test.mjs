// Case engineering/T2289 tests: engineering/F279
import assert from 'node:assert/strict';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const { judgeHoldWithEvidence } = await import(`${repo}/engineering/release-management/05-src/phase/judge-act.mjs`);
const A = { id: 'x/T2', path: 'T2.test.mjs', parked: false }, B = { id: 'x/T3', path: 'T3.test.mjs', parked: false };
const evidence = { observed: { 'x/T2': 'GREEN', 'x/T3': 'GREEN' }, evidence: { revision: 'r', expectedRevision: 'r', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] }, integrity: { valid: true, source: 'run-report', problems: [] } } };
const judge = (registered, ev = evidence) => judgeHoldWithEvidence({ changes: [{ id: 'x/C2', applicable: [A, B] }], retros: [{ reflects: ['x/C2'] }], evidence: ev, registered });
export const id = 'engineering/T2289';
export const tests = ['engineering/F279'];
export const title = 'a carried Change whose registered list cannot be read makes hold Act UNKNOWN, and an empty readable list with every Case GREEN passes';
export async function run() {
  const bad = judge([{ change: 'x/C2', list: { verdict: 'UNKNOWN', ids: [], findings: ['the text is not JSON'] } }]);
  assert.equal(bad.verdict, 'UNKNOWN', 'an unreadable registration is never a pass');
  assert.match(bad.message ?? '', /x\/C2/, 'it names the Change');
  assert.equal(judge([{ change: 'x/C2', list: { verdict: 'PASS', ids: [], findings: [] } }]).verdict, 'PASS', 'an empty readable list with every Case GREEN passes');
}
