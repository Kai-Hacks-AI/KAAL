// Case change/T2251 tests: change/G33
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
import { judgeRedAdded } from '../../lib/red-added.mjs';
export const id = 'change/T2251';
export const tests = ['change/G33'];
export const closes = ['change/G33'];
export const title = 'an id or a reference of only whitespace is UNKNOWN naming the cause, in both judges';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// The schema name the judge accepts at this point (the retired name until C318's DO, the shared name after it): the Case claims the SYNC and whitespace rules, not the name.
const SCHEMA = /const SCHEMA = '([^']+)'/.exec(readFileSync(fileURLToPath(new URL('../../lib/planned-red.mjs', import.meta.url)), 'utf8'))[1];
const good = { id: 'test/cases.test.mjs > Cases > change/T1', reference: 'change/C9' };
export function run() {
  for (const bad of [{ id: '   ', reference: 'change/C9' }, { id: good.id, reference: '\t ' }]) {
    const after = { schema: SCHEMA, entries: [bad] };
    const a = judgePlannedRed({ phase: 'PLAN', before: null, after });
    assert.equal(a.verdict, 'UNKNOWN');
    const b = judgeRedAdded({ kind: 'planned', phase: 'PLAN', before: null, after });
    assert.equal(b.verdict, 'UNKNOWN');
  }
  assert.equal(judgePlannedRed({ phase: 'PLAN', before: null, after: { schema: SCHEMA, entries: [good] } }).verdict, 'PASS');
}
test(id, () => run());
