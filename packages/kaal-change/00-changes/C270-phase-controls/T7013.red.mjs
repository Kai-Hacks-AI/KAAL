// Case change/T7013 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyCommit } from '../../lib/phase-commits.mjs';
import { limitDoTurn } from '../../lib/limit-do-turn.mjs';
import { freezeDoCases } from '../../lib/freeze-do-cases.mjs';
import { commit, file, verdicts } from './fixtures.mjs';
export const id = 'change/T7013';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'a merge is not an integration when it changes anything of its own: more than one parent alone conceals nothing';
const merge = (changed, { before = { T1: 'RED' }, after = before } = {}) => commit({ parents: ['a', 'b'], changed, before: verdicts(before), after: verdicts(after) });
export function run() {
  assert.deepEqual(classifyCommit(merge([file('pkg/lib/x.mjs', 'M', 'implementation', 'inherited'), file('pkg/T1.test.mjs', 'M', 'case', 'inherited')])).classes, ['integration']);
  // Negative: an implementation file the merge changes itself is not exempt.
  const hidden = merge([file('pkg/lib/x.mjs', 'M', 'implementation', 'own')], { before: { T1: 'RED' }, after: { T1: 'RED' } });
  assert.deepEqual(classifyCommit(hidden).classes, ['implementation'], 'a merge that edits implementation was exempted as a SYNC');
  const judged = limitDoTurn({ commits: [hidden] });
  assert.equal(judged.verdict, 'FAIL', 'implementation hidden in a merge escaped the DO controls');
  assert.deepEqual(judged.findings.map((f) => f.kind), ['no-turn']);
  // Negative: a Case change inside a merge is judged as any commit of the DO.
  const caseEdit = merge([file('pkg/T1.test.mjs', 'M', 'case', 'own')]);
  assert.equal(classifyCommit(caseEdit).classes.includes('integration'), false);
  const edited = commit({ parents: ['a', 'b'], before: { T1: { verdict: 'RED', digest: 'a' } }, after: { T1: { verdict: 'RED', digest: 'edited' } }, changed: [file('pkg/T1.test.mjs', 'M', 'case', 'own')] });
  assert.equal(freezeDoCases({ phase: 'DO', commits: [edited] }).verdict, 'FAIL', 'a Case edited inside a merge was exempted');
  // A path without an origin cannot be told apart: UNKNOWN, never exempt.
  assert.ok(classifyCommit(commit({ parents: ['a', 'b'], changed: [{ path: 'x', status: 'M', role: 'implementation' }] })).unknown);
}
test(id, () => run());
