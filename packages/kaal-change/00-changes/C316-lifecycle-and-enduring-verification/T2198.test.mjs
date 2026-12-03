// Case change/T2198 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeOrientation } from '../../lib/folder-orientation.mjs';
export const id = 'change/T2198';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'a Case or artifact of a target kind in a Change folder is target-kind-in-change-folder, and a Defect is a target kind';
const folder = (artifacts) => judgeOrientation({ folder: 'change/C9', artifacts });
export function run() {
  assert.equal(folder([{ path: 'T1.test.mjs', kind: 'T', claims: ['change/G3', 'change/C9'] }, { path: 'G3.md', kind: 'G' }]).verdict, 'PASS');
  const defect = folder([{ path: 'T2.test.mjs', kind: 'T', claims: ['change/D4'] }]);
  assert.equal(defect.verdict, 'FAIL');
  assert.deepEqual(defect.findings, [{ kind: 'target-kind-in-change-folder', entry: 'T2.test.mjs' }]);
  const req = folder([{ path: 'F7.md', kind: 'F' }]);
  assert.deepEqual(req.findings.map((f) => f.kind), ['target-kind-in-change-folder']);
}
test(id, () => run());
