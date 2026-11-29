// Case engineering/T1734 tests: engineering/F231
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILE = join(repo, 'engineering/placement/lane/judge-lane.mjs');
export const id = 'engineering/T1734';
export const tests = ['engineering/F231'];
export const title = 'the lane judge accepts a planned-red entry only when its parked file is observed RED by its assertion, and names every other deviation';
const FOLDER = '00-changes/C900-a';
const PARKED = `${FOLDER}/T9.red.mjs`;
const t = (file, name, actual) => ({ id: `${file} > ${name}`, file, name, actual });
const report = (tests, problems = []) => ({ schema: 'kaal-testing/run-report@1', tests, diagnostics: [], execution: { complete: problems.length === 0, files: [], problems } });
const change = (entries, extra = {}) => [{ id: 'controls/C900', open: true, folder: FOLDER, entries, ...extra }];
const E = { id: 'controls/T9', reference: 'T9.red.mjs' };
export async function run() {
  assert.ok(existsSync(FILE), 'engineering/placement/lane/judge-lane.mjs is absent');
  assert.doesNotMatch(readFileSync(FILE, 'utf8'), /^import /m, 'the judge imports something, so it is not pure');
  const { judgeLane } = await import(pathToFileURL(FILE).href);
  const judge = (tests, changes, problems) => judgeLane({ report: report(tests, problems), changes });
  const ok = judge([t(PARKED, 'controls/T9', 'RED'), t('test/a.test.mjs', 'other', 'GREEN')], change([E]));
  assert.equal(ok.ok, true); assert.deepEqual(ok.held, ['controls/T9']); assert.deepEqual(ok.findings, []);
  assert.equal(judge([t('test/a.test.mjs', 'other', 'GREEN')], change([])).ok, true, 'nothing planned and all GREEN passes');
  const finds = (r) => r.findings;
  assert.deepEqual(finds(judge([t(PARKED, 'controls/T9', 'GREEN')], change([E]))), ['green:controls/T9'], 'a planned Case that passes early is found');
  assert.deepEqual(finds(judge([t(PARKED, 'controls/T9', 'UNKNOWN')], change([E]))), ['error:controls/T9'], 'a planned Case that ends before its assertion is found');
  assert.deepEqual(finds(judge([], change([E]))), ['absent:controls/T9'], 'a planned Case that did not run is found');
  assert.deepEqual(finds(judge([t(PARKED, 'controls/T8', 'RED')], change([E]))), ['mismatch:controls/T9'], 'a parked file that holds another Case than the entry names is found');
  assert.deepEqual(finds(judge([t(PARKED, 'controls/T9', 'RED'), t('test/a.test.mjs', 'x', 'RED')], change([E]))), ['red:test/a.test.mjs > x'], 'an unplanned RED is found');
  assert.deepEqual(finds(judge([t(PARKED, 'controls/T9', 'RED'), t('test/a.test.mjs', 'x', 'UNKNOWN')], change([E]))), ['unknown:test/a.test.mjs > x'], 'an unplanned UNKNOWN is found');
  const inc = judge([t(PARKED, 'controls/T9', 'RED')], change([E]), [{ file: 'f', kind: 'timeout', detail: 'x' }]);
  assert.equal(inc.ok, false); assert.ok(inc.findings.includes('incomplete'), 'an incomplete run is found');
  const closed = judge([], change([E], { open: false }));
  assert.deepEqual(closed.findings, ['closed:controls/T9'], 'an entry still held by a Change that has its ACT is found');
  for (const reference of ['../T9.red.mjs', '/etc/T9.red.mjs', '']) assert.deepEqual(finds(judge([], change([{ id: 'controls/T9', reference }]))), ['outside:controls/T9'], `a reference that leaves the Change folder (${reference}) is found`);
}
