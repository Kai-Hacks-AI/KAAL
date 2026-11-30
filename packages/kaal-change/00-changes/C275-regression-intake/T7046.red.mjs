// Case change/T7046 tests: change/G27
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedOnMain } from '../../lib/planned-on-main.mjs';
export const id = 'change/T7046';
export const tests = ['change/G27'];
export const closes = ['change/G27'];
export const title = 'planned on main: a target not given or not known, a list without a schema string, a bad entry or a repeated id is UNKNOWN naming the cause';
const list = (ids = []) => ({ schema: 'kaal-change/planned-red@1', entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C275' })) });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const bad = [
    { target: undefined, list: null }, { target: 'trunk', list: null }, { target: 'default', list: { entries: [] } }, { target: 'default', list: { schema: '', entries: [] } }, { target: 'default', list: { schema: 'kind-red@1' } },
    { target: 'default', list: { schema: 'kaal-change/planned-red@1', entries: [{ id: 'a' }] } },
    { target: 'default', list: { schema: 'kaal-change/planned-red@1', entries: [{ id: 'a', reference: 'r' }, { id: 'a', reference: 'r' }] } },
    { target: 'default', list: 'x' }, { target: 'default' },
  ];
  for (const o of bad) {
    const r = judgePlannedOnMain(o);
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(o));
    assert.ok(r.message.length > 0, 'no cause');
  }
  assert.equal(judgePlannedOnMain().verdict, 'UNKNOWN');
}
test(id, () => run());
