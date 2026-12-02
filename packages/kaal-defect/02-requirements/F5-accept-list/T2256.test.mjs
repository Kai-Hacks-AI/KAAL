// Case defect/T2256 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
const R = 'r1';
// One Defect x/D1 (its record may carry claims), Case x/T1 that points at it, and a known-red list in an instance folder away from every place handed over.
function fixture({ record = '', entries = [{ id: 'x/T1', reference: 'x/D1' }] } = {}) {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'known-'));
  for (const sub of ['defects', 'cases', 'instance']) mkdirSync(join(d, sub));
  writeFileSync(join(d, 'defects', 'x-D1.md'), `---\nid: x/D1\n---\n# x/D1\n${record}`);
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D1\n');
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'a', defects: join(d, 'defects'), architecture: [], cases: [join(d, 'cases')] }]));
  writeFileSync(join(d, 'instance', 'list.json'), JSON.stringify({ schema: 'kaal-controls/red-list@1', entries }));
  return d;
}
const rec = (outcome) => ({ case: 'x/T1', run: '1', revision: R, outcome, complete: true });
const run1 = (d, records, flag) => {
  writeFileSync(join(d, 'records.json'), JSON.stringify(records));
  return spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R, flag, join(d, 'instance', 'list.json')], { encoding: 'utf8' });
};
const lines = (r) => r.stdout.split('\n').filter(Boolean);
export const id = 'defect/T2256';
export const tests = ['defect/F5'];
export const title = 'the list a caller hands over with --known names Known REDs, and each valid entry prints known with the Case\'s own outcome';
export async function run() {
  const d = fixture();
  const r = run1(d, [rec('RED')], '--known');
  assert.equal(r.status, 0, 'a valid known list is no failure');
  assert.ok(lines(r).includes('known x/D1 x/T1 RED'), 'a listed Case that points at a recorded Defect is a Known RED, with its own outcome');
  assert.ok(!lines(r).some((l) => l.startsWith('accepted')), 'Defect accepts nothing');
}
