// Case defect/T2264 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
const R = 'r1';
// One Defect x/D1 (its record may carry claims), Case x/T1 that points at it, and the plain entries the consumer hands over after reading its list with Controls' reader.
function fixture({ record = '', entries = [{ id: 'x/T1', reference: 'x/D1' }] } = {}) {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'known-'));
  for (const sub of ['defects', 'cases', 'instance']) mkdirSync(join(d, sub));
  writeFileSync(join(d, 'defects', 'x-D1.md'), `---\nid: x/D1\n---\n# x/D1\n${record}`);
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D1\n');
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'a', defects: join(d, 'defects'), architecture: [], cases: [join(d, 'cases')] }]));
  writeFileSync(join(d, 'instance', 'list.json'), JSON.stringify(entries));
  return d;
}
const rec = (outcome) => ({ case: 'x/T1', run: '1', revision: R, outcome, complete: true });
const run1 = (d, records, flag) => {
  writeFileSync(join(d, 'records.json'), JSON.stringify(records));
  return spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R, flag, join(d, 'instance', 'list.json')], { encoding: 'utf8' });
};
const lines = (r) => r.stdout.split('\n').filter(Boolean);
export const id = 'defect/T2264';
export const tests = ['defect/F5'];
export const title = 'Defect reads no list format: it takes the plain entries a consumer hands over after Controls\' reader, validates only the pointer and the Case, and imports no Controls';
export async function run() {
  const d = fixture();
  assert.ok(lines(run1(d, [rec('RED')], '--known')).includes('known x/D1 x/T1 RED'), 'plain entries are enough');
  // The shared document is the reader\'s to check; handed whole, it is refused here, not parsed a second time.
  writeFileSync(join(d, 'instance', 'list.json'), JSON.stringify({ schema: 'kaal-controls/red-list@1', entries: [{ id: 'x/T1', reference: 'x/D1' }] }));
  const r = run1(d, [rec('RED')], '--known');
  assert.equal(r.status, 2, 'the list document is not the contract');
  assert.ok(!lines(r).includes('known x/D1 x/T1 RED'), 'a document is not read');
  const src = readFileSync(script, 'utf8');
  assert.ok(!/kaal-controls|red-list@1|readRedList/.test(src), 'the script keeps no copy of the list format and imports no Controls');
}
