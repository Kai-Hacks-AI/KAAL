// Case controls/T1897 tests: controls/F249
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const TDD = join(pkg, 'skills/kaal-controls/scripts/tdd.mjs');
export const id = 'controls/T1897';
export const tests = ['controls/F249'];
export const title = 'judgeWeakened fails a removed Case or fewer assertions unless an open regression record names it, reports a changed assertion list and a changed file, passes equal fingerprints, and says UNKNOWN for fingerprints it cannot read';
const fp = (assertions = 'h1', count = 2, file = 'f1') => ({ file, assertions, count });
const reg = (ids, open = true) => ({ kind: 'regression', holder: 'e/1', open, entries: ids.map((id) => ({ id, reference: 'e/1' })) });
export async function run() {
  assert.ok(existsSync(TDD), 'skills/kaal-controls/scripts/tdd.mjs is absent');
  const { judgeWeakened } = await import(pathToFileURL(TDD).href);
  const j = (base, head, allowed = []) => judgeWeakened({ base, head, allowed });
  const kinds = (r) => r.findings.map((x) => `${x.kind}:${x.id}`);
  assert.equal(j({ a: fp() }, { a: fp() }).verdict, 'PASS', 'equal fingerprints did not pass');
  let r = j({ a: fp() }, {});
  assert.equal(r.verdict, 'FAIL'); assert.deepEqual(kinds(r), ['removed:a'], 'a removed Case was not found');
  r = j({ a: fp('h1', 3) }, { a: fp('h2', 2) });
  assert.equal(r.verdict, 'FAIL'); assert.deepEqual(kinds(r), ['fewer:a'], 'fewer assertions were not found');
  assert.equal(j({ a: fp() }, {}, [reg(['a'])]).verdict, 'PASS', 'an open regression record that names the Case did not allow its removal');
  assert.equal(j({ a: fp('h1', 3) }, { a: fp('h2', 2) }, [reg(['a'])]).verdict, 'PASS', 'an open regression record did not allow fewer assertions');
  assert.equal(j({ a: fp() }, {}, [reg(['a'], false)]).verdict, 'FAIL', 'a closed record allowed a removal');
  assert.equal(j({ a: fp() }, {}, [reg(['b'])]).verdict, 'FAIL', 'a record for another Case allowed a removal');
  assert.equal(j({ a: fp() }, {}, [{ kind: 'planned', holder: 'c/1', open: true, entries: [{ id: 'a', reference: 'c/1' }] }]).verdict, 'FAIL', 'a record that is not a regression allowed a removal');
  r = j({ a: fp('h1', 2) }, { a: fp('h2', 2) });
  assert.equal(r.verdict, 'REPORT'); assert.deepEqual(kinds(r), ['changed:a'], 'a changed assertion list with the same count was not reported');
  r = j({ a: fp('h1', 2, 'f1') }, { a: fp('h1', 2, 'f2') });
  assert.equal(r.verdict, 'REPORT'); assert.deepEqual(kinds(r), ['refactor:a'], 'a changed file alone was not reported as a refactor');
  assert.equal(j({}, { a: fp() }).verdict, 'PASS', 'a new Case was found');
  for (const bad of [j(undefined, {}), j({}, null), j({ a: { file: 'f' } }, { a: fp() }), j({ a: fp() }, { a: { file: 'f', assertions: 'h', count: -1 } }), j({ a: fp() }, {}, 'nope')]) assert.equal(bad.verdict, 'UNKNOWN', 'unreadable input was not UNKNOWN');
}
