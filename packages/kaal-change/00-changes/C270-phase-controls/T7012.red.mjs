// Case change/T7012 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { freezeDoCases } from '../../lib/freeze-do-cases.mjs';
import { commit, file } from './fixtures.mjs';
export const id = 'change/T7012';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'a Case-only commit in the DO cannot silently modify or remove a Case, and the same change in a PLAN is a reviewed amendment that is preserved';
const cases = (o) => Object.fromEntries(Object.entries(o).map(([id, [verdict, digest]]) => [id, { verdict, digest }]));
// No implementation file changes: the commit touches Cases only.
const caseOnly = (before, after) => commit({ before: cases(before), after: cases(after), changed: [file('pkg/00-changes/C9/T1.test.mjs', 'M', 'case')] });
export function run() {
  const modified = freezeDoCases({ phase: 'DO', commits: [caseOnly({ T1: ['RED', 'a'] }, { T1: ['RED', 'edited'] })] });
  assert.equal(modified.verdict, 'FAIL', 'a Case-only commit in the DO modified a Case unnoticed');
  assert.deepEqual(modified.findings.map((f) => [f.kind, f.case]), [['modified', 'T1']]);
  const removed = freezeDoCases({ phase: 'DO', commits: [caseOnly({ T1: ['RED', 'a'], T2: ['RED', 'b'] }, { T1: ['RED', 'a'] })] });
  assert.deepEqual(removed.findings.map((f) => [f.kind, f.case]), [['removed', 'T2']]);
  const rename = freezeDoCases({ phase: 'DO', commits: [caseOnly({ T1: ['RED', 'a'] }, { T1: ['RED', 'a'] })] });
  assert.equal(rename.verdict, 'PASS', 'a delivery rename in the DO was taken for a change');
  const amendment = freezeDoCases({ phase: 'PLAN', commits: [caseOnly({ T1: ['RED', 'a'] }, { T1: ['RED', 'edited'] })] });
  assert.equal(amendment.verdict, 'PASS', 'a reviewed amendment of a PLAN was found');
  assert.equal(amendment.applies, false, 'a PLAN was judged by the freeze of the DO');
}
test(id, () => run());
