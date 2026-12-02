// Case change/T2248 tests: change/G32
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
export const id = 'change/T2248';
export const tests = ['change/G32'];
export const closes = ['change/G32'];
export const title = 'a SYNC may carry entries that the source holds with the same reference';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// The schema name the judge accepts at this point (the retired name until C318's DO, the shared name after it): the Case claims the SYNC and whitespace rules, not the name.
const SCHEMA = /const SCHEMA = '([^']+)'/.exec(readFileSync(fileURLToPath(new URL('../../lib/planned-red.mjs', import.meta.url)), 'utf8'))[1];
const e = (n, reference = 'change/C9') => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference });
const TARGET = { list: 'C9', scope: 'change/C9' };
const src = (...entries) => ({ kind: 'planned', list: 'C9', context: 'change/C9', scope: 'change/C9', entries });
const list = (...entries) => ({ schema: SCHEMA, entries });
export function run() {
  const r = judgePlannedRed({ phase: 'SYNC', target: TARGET, before: list(e(1)), after: list(e(1), e(2)), source: src(e(1), e(2)) });
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.findings, []);
  assert.equal(judgePlannedRed({ phase: 'SYNC', target: TARGET, before: list(e(1)), after: list(e(1)), source: src(e(1)) }).verdict, 'PASS');
}
test(id, () => run());
