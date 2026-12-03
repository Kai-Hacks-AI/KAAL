// Case change/T2254 tests: change/G32
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
export const id = 'change/T2254';
export const tests = ['change/G32'];
export const closes = ['change/G32'];
export const title = 'another valid list, or a changed scope, cannot carry authorization: the entries are uncarried';
// The schema name the judge accepts at this point (the retired name until C318's DO, the shared name after it): the Case claims the carry rule, not the name.
const SCHEMA = /const SCHEMA = '([^']+)'/.exec(readFileSync(fileURLToPath(new URL('../../lib/planned-red.mjs', import.meta.url)), 'utf8'))[1];
const e = (n) => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference: 'change/C9' });
const list = (...entries) => ({ schema: SCHEMA, entries });
const base = { phase: 'SYNC', target: { list: 'C9', scope: 'change/C9' }, before: list(), after: list(e(1)) };
const source = { kind: 'planned', list: 'C9', context: 'change/C9', scope: 'change/C9', entries: [e(1)] };
export function run() {
  assert.equal(judgePlannedRed({ ...base, source }).verdict, 'PASS', 'the same list, kind, scope and context carries');
  for (const changed of [{ list: 'C10' }, { scope: 'change/C9@2' }, { context: 'change/C10' }]) {
    const r = judgePlannedRed({ ...base, source: { ...source, ...changed } });
    assert.equal(r.verdict, 'FAIL', JSON.stringify(changed));
    assert.deepEqual(r.findings.map((f) => f.kind), ['uncarried-entry'], JSON.stringify(changed));
  }
}
test(id, () => run());
