// Case change/T7054 tests: change/G29
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
export const id = 'change/T7054';
export const tests = ['change/G29'];
export const closes = ['change/G29'];
export const title = 'planned red: a list of kaal-controls/red-list@1 is judged, and the retired kaal-change/planned-red@1 is UNKNOWN';
const list = (schema, ids = []) => ({ schema, entries: ids.map((i) => ({ id: `test/cases.test.mjs > Cases > change/T${i}`, reference: 'change/C276' })) });
export function run() {
  const NEW = 'kaal-controls/red-list@1';
  const OLD = 'kaal-change/planned-red@1';
  const ok = judgePlannedRed({ phase: 'PLAN', before: list(NEW, [1]), after: list(NEW, [1, 2]) });
  assert.equal(ok.verdict, 'PASS');
  assert.equal(judgePlannedRed({ phase: 'DO', before: list(NEW, [1, 2]), after: list(NEW, [1]) }).verdict, 'PASS');
  for (const [before, after] of [[list(OLD, [1]), list(OLD, [1])], [list(NEW, [1]), list(OLD, [1])], [list(OLD, [1]), list(NEW, [1])]]) {
    const r = judgePlannedRed({ phase: 'PLAN', before, after });
    assert.equal(r.verdict, 'UNKNOWN');
    assert.ok(r.message.includes(NEW), 'the cause names the schema it expects');
  }
}
test(id, () => run());
