// Case defect/T2258 tests: defect/I2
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
export const id = 'defect/T2258';
export const tests = ['defect/I2'];
export const title = 'Defect accepts nothing: the old --accepted flag fails closed and names --known';
export async function run() {
  const d = fixture();
  const r = run1(d, [rec('RED')], '--accepted');
  assert.equal(r.status, 2, 'a flag that accepts is refused, it is not read');
  assert.ok(!lines(r).some((l) => l.startsWith('accepted')), 'nothing is accepted');
  assert.match(r.stdout + r.stderr, /--known/, 'the refusal names the flag that stays');
}
