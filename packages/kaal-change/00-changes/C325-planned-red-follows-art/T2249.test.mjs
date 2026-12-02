// Case change/T2249 tests: change/G32
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgePlannedRed } from '../../lib/planned-red.mjs';
export const id = 'change/T2249';
export const tests = ['change/G32'];
export const closes = ['change/G32'];
export const title = 'a SYNC authorizes nothing: an entry the source does not hold, or holds with another reference, is uncarried';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// The schema name the judge accepts at this point (the retired name until C318's DO, the shared name after it): the Case claims the SYNC and whitespace rules, not the name.
const SCHEMA = /const SCHEMA = '([^']+)'/.exec(readFileSync(fileURLToPath(new URL('../../lib/planned-red.mjs', import.meta.url)), 'utf8'))[1];
const e = (n, reference = 'change/C9') => ({ id: `test/cases.test.mjs > Cases > change/T${n}`, reference });
const TARGET = { list: 'C9', scope: 'change/C9' };
const src = (...entries) => ({ kind: 'planned', list: 'C9', context: 'change/C9', scope: 'change/C9', entries });
const list = (...entries) => ({ schema: SCHEMA, entries });
export function run() {
  const notInSource = judgePlannedRed({ phase: 'SYNC', target: TARGET, before: list(), after: list(e(2), e(1)), source: src(e(1)) });
  assert.equal(notInSource.verdict, 'FAIL');
  assert.deepEqual(notInSource.findings, [{ kind: 'uncarried-entry', entry: e(2).id }]);
  const otherRef = judgePlannedRed({ phase: 'SYNC', target: TARGET, before: list(), after: list(e(1, 'change/C10')), source: src(e(1)) });
  assert.equal(otherRef.verdict, 'FAIL');
  assert.deepEqual(otherRef.findings.map((f) => f.kind), ['uncarried-entry']);
}
test(id, () => run());
