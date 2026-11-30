// Case change/T7045 tests: change/G27
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedOnMain } from '../../lib/planned-on-main.mjs';
export const id = 'change/T7045';
export const tests = ['change/G27'];
export const closes = ['change/G27'];
export const title = 'planned on main: a default target with entries is planned-on-main per entry, a collector, an empty list and an absent file pass';
const list = (ids = []) => ({ schema: 'kaal-change/planned-red@1', entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C275' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const r = judgePlannedOnMain({ target: 'default', list: list([2, 1]) });
  assert.equal(r.verdict, 'FAIL');
  assert.deepEqual(kinds(r), ['planned-on-main', 'planned-on-main']);
  const ids = r.findings.map((f) => f.entry);
  assert.deepEqual(ids, [...ids].sort(), 'findings are not sorted');
  assert.equal(judgePlannedOnMain({ target: 'collector', list: list([1]) }).verdict, 'PASS');
  assert.equal(judgePlannedOnMain({ target: 'default', list: list([]) }).verdict, 'PASS');
  assert.equal(judgePlannedOnMain({ target: 'default', list: null }).verdict, 'PASS');
}
test(id, () => run());
