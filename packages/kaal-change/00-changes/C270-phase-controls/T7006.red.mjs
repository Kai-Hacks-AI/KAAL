// Case change/T7006 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { freezeDoCases } from '../../lib/freeze-do-cases.mjs';
import { commit, file, implementing } from './fixtures.mjs';
export const id = 'change/T7006';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'freeze Do Cases: an implementation commit adds, removes or modifies no Case, and a delivery rename with the same text is none of these';
const cases = (o) => Object.fromEntries(Object.entries(o).map(([id, [verdict, digest]]) => [id, { verdict, digest }]));
const at = (before, after, changed = [file('pkg/lib/x.mjs', 'M', 'implementation')]) => commit({ before: cases(before), after: cases(after), changed });
export function run() {
  assert.equal(freezeDoCases({ commits: [implementing({ T1: 'RED' }, { T1: 'GREEN' })] }).verdict, 'PASS');
  const added = freezeDoCases({ commits: [at({ T1: ['RED', 'a'] }, { T1: ['RED', 'a'], T2: ['RED', 'b'] })] });
  assert.deepEqual(added.findings.map((f) => [f.kind, f.case]), [['added', 'T2']]);
  const removed = freezeDoCases({ commits: [at({ T1: ['RED', 'a'], T2: ['RED', 'b'] }, { T1: ['RED', 'a'] })] });
  assert.deepEqual(removed.findings.map((f) => [f.kind, f.case]), [['removed', 'T2']]);
  const modified = freezeDoCases({ commits: [at({ T1: ['RED', 'a'] }, { T1: ['GREEN', 'changed'] })] });
  assert.deepEqual(modified.findings.map((f) => [f.kind, f.case]), [['modified', 'T1']]);
  assert.equal(modified.verdict, 'FAIL');
  const renamed = freezeDoCases({ commits: [at({ T1: ['RED', 'a'] }, { T1: ['GREEN', 'a'] }, [file('pkg/T1.test.mjs', 'R', 'case'), file('pkg/lib/x.mjs', 'M', 'implementation')])] });
  assert.equal(renamed.verdict, 'PASS', 'a delivery rename with the same text was taken for a change');
  assert.equal(freezeDoCases({ commits: [at({ T1: ['RED', 'a'] }, { T1: ['RED', 'a'] }, [file('pkg/x.md', 'M', 'record')])] }).applies, false);
}
test(id, () => run());
