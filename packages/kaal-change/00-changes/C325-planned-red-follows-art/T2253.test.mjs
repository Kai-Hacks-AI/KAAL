// Case change/T2253 tests: change/G32
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
export const id = 'change/T2253';
export const tests = ['change/G32'];
export const closes = ['change/G32'];
export const title = 'a carried authorization needs its kind, list, scope and context: a missing one is UNKNOWN, a reference that is not the context is uncarried';
// The schema name the judge accepts at this point (the retired name until C318's DO, the shared name after it): the Case claims the context rule, not the name.
const SCHEMA = /const SCHEMA = '([^']+)'/.exec(readFileSync(fileURLToPath(new URL('../../lib/planned-red.mjs', import.meta.url)), 'utf8'))[1];
const e = (n, reference = 'change/C9') => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference });
const list = (...entries) => ({ schema: SCHEMA, entries });
const base = { phase: 'SYNC', target: { list: 'C9', scope: 'change/C9' }, before: list(), after: list(e(1)) };
export function run() {
  const ok = { kind: 'planned', list: 'C9', context: 'change/C9', scope: 'change/C9', entries: [e(1)] };
  assert.equal(judgePlannedRed({ ...base, source: ok }).verdict, 'PASS');
  for (const bad of [{ ...ok, context: undefined }, { ...ok, kind: 'accepted' }, { ...ok, list: undefined }, { ...ok, scope: undefined }]) {
    const r = judgePlannedRed({ ...base, source: bad });
    assert.equal(r.verdict, 'UNKNOWN');
    assert.notEqual(r.message, '');
  }
  const other = judgePlannedRed({ ...base, source: { ...ok, context: 'change/C10' } });
  assert.equal(other.verdict, 'FAIL');
  assert.deepEqual(other.findings.map((f) => f.kind), ['uncarried-entry']);
}
test(id, () => run());
