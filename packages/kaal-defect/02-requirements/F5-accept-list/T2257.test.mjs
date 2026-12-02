// Case defect/T2257 tests: defect/F5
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
export const id = 'defect/T2257';
export const tests = ['defect/F5'];
export const title = 'a RED stays RED beside its known entry, and a status or tests claim in the Defect record changes neither the outcome nor the state';
export async function run() {
  // The record claims it is answered and lists a Case; the observed Case is RED.
  const d = fixture({ record: '\n```json\n{ "id": "x/D1", "status": "answered", "tests": ["x/T9"] }\n```\n' });
  const r = run1(d, [rec('RED')], '--known');
  assert.ok(lines(r).includes('known x/D1 x/T1 RED'), 'the observed outcome is authoritative, RED stays RED');
  assert.ok(lines(r).includes('confirmed x/D1'), 'the state comes from the Case, not from a status the record claims');
  assert.ok(!lines(r).some((l) => l.includes('x/T9') && !l.startsWith('stray')), 'a Case named only in the record is not listed as known');
  assert.ok(lines(run1(d, [rec('GREEN')], '--known')).includes('known x/D1 x/T1 GREEN'), 'a Case that turned GREEN shows GREEN');
}
