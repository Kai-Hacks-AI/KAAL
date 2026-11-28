// Case change/T7006 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { freezeDoCases as freeze } from '../../lib/freeze-do-cases.mjs';
import { commit, file, implementing } from './fixtures.mjs';
export const id = 'change/T7006';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'freeze Do Cases: in the DO no commit adds, removes or modifies a Case, and a delivery rename with the same text is none of these; a PLAN is not judged and a missing phase is UNKNOWN';
const cases = (o) => Object.fromEntries(Object.entries(o).map(([id, [verdict, digest]]) => [id, { verdict, digest }]));
const at = (before, after, changed = [file('pkg/lib/x.mjs', 'M', 'implementation')]) => commit({ before: cases(before), after: cases(after), changed });
export function run() {
  assert.equal(freeze({ phase: 'DO', commits: [implementing({ T1: 'RED' }, { T1: 'GREEN' })] }).verdict, 'PASS');
  const added = freeze({ phase: 'DO', commits: [at({ T1: ['RED', 'a'] }, { T1: ['RED', 'a'], T2: ['RED', 'b'] })] });
  assert.deepEqual(added.findings.map((f) => [f.kind, f.case]), [['added', 'T2']]);
  const removed = freeze({ phase: 'DO', commits: [at({ T1: ['RED', 'a'], T2: ['RED', 'b'] }, { T1: ['RED', 'a'] })] });
  assert.deepEqual(removed.findings.map((f) => [f.kind, f.case]), [['removed', 'T2']]);
  const modified = freeze({ phase: 'DO', commits: [at({ T1: ['RED', 'a'] }, { T1: ['GREEN', 'changed'] })] });
  assert.deepEqual(modified.findings.map((f) => [f.kind, f.case]), [['modified', 'T1']]);
  assert.equal(modified.verdict, 'FAIL');
  const renamed = freeze({ phase: 'DO', commits: [at({ T1: ['RED', 'a'] }, { T1: ['GREEN', 'a'] }, [file('pkg/T1.test.mjs', 'R', 'case'), file('pkg/lib/x.mjs', 'M', 'implementation')])] });
  assert.equal(renamed.verdict, 'PASS', 'a delivery rename with the same text was taken for a change');
  assert.equal(freeze({ phase: 'DO', commits: [at({ T1: ['RED', 'a'] }, { T1: ['RED', 'a'] }, [file('pkg/x.md', 'M', 'record')])] }).applies, true, 'a record commit of the DO escaped the freeze');
  assert.equal(freeze({ phase: 'PLAN', commits: [at({ T1: ['RED', 'a'] }, { T1: ['RED', 'b'] })] }).applies, false, 'a reviewed amendment of a PLAN was judged');
  for (const phase of [undefined, 'ACT', 7]) assert.equal(freeze({ phase, commits: [at({ T1: ['RED', 'a'] }, { T1: ['RED', 'a'] })] }).verdict, 'UNKNOWN', 'a phase of ' + phase + ' was judged');
}
test(id, () => run());
