// Case change/T2250 tests: change/G32
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
export const id = 'change/T2250';
export const tests = ['change/G32'];
export const closes = ['change/G32'];
export const title = 'a SYNC that changes the list and gives no source is UNKNOWN naming the missing fact, never a pass';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// The schema name the judge accepts at this point (the retired name until C318's DO, the shared name after it): the Case claims the SYNC and whitespace rules, not the name.
const SCHEMA = /const SCHEMA = '([^']+)'/.exec(readFileSync(fileURLToPath(new URL('../../lib/planned-red.mjs', import.meta.url)), 'utf8'))[1];
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C9' });
const list = (...entries) => ({ schema: SCHEMA, entries });
export function run() {
  for (const source of [undefined, null]) {
    const r = judgePlannedRed({ phase: 'SYNC', target: { list: 'C9', scope: 'change/C9' }, before: list(), after: list(e(1)), ...(source === undefined ? {} : { source }) });
    assert.equal(r.verdict, 'UNKNOWN');
    assert.ok(r.message.includes('source'), 'the cause names the missing fact');
  }
  assert.equal(judgePlannedRed({ phase: 'SYNC', before: list(e(1)), after: list(e(1)) }).verdict, 'PASS');
}
test(id, () => run());
