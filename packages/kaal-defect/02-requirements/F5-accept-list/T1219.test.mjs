// Case defect/T1219 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
export const id = 'defect/T1219';
export const tests = ['defect/F5'];

const R = 'r1';
// One Defect x/D1 with two Cases that point at it; the accept list sits in an instance folder away from every place handed over.
const shape = (l) => (Array.isArray(l) ? { schema: 'kaal-controls/red-list@1', entries: l.map((e) => ({ id: e.case, reference: e.defect })) } : l);
function fixture(accepted) {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'accepted-'));
  for (const sub of ['defects', 'cases', 'instance']) mkdirSync(join(d, sub));
  writeFileSync(join(d, 'defects', 'x-D1.md'), '---\nid: x/D1\n---\n# x/D1\n');
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D1\n');
  writeFileSync(join(d, 'cases', 'T2.test.mjs'), '// Case x/T2 tests: x/D1\n');
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'a', defects: join(d, 'defects'), architecture: [], cases: [join(d, 'cases')] }]));
  writeFileSync(join(d, 'instance', 'accepted.json'), JSON.stringify(shape(accepted)));
  return d;
}
const rec = (c, outcome) => ({ case: c, run: '1', revision: R, outcome, complete: true });
const check = (d, records, withList = true) => {
  writeFileSync(join(d, 'records.json'), JSON.stringify(records));
  return spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R, ...(withList ? ['--accepted', join(d, 'instance', 'accepted.json')] : [])], { encoding: 'utf8' });
};
const lines = (r) => r.stdout.split('\n').filter(Boolean);

export const title = 'an accept list the caller hands over names the reds that are accepted, shows each Case\'s own outcome, writes nothing, and a pointer alone accepts nothing';
export async function run() {
  const d = fixture([{ defect: 'x/D1', case: 'x/T1' }]);
  const before = readFileSync(join(d, 'instance', 'accepted.json'), 'utf8');
  const r = check(d, [rec('x/T1', 'RED'), rec('x/T2', 'RED')]);
  assert.equal(r.status, 0, 'a valid accept list is no failure');
  assert.ok(lines(r).includes('accepted x/D1 x/T1 RED'), 'a listed Case that points at a recorded Defect is accepted, with its own outcome beside it');
  assert.ok(lines(r).includes('confirmed x/D1'), 'the derived state is still reported as evidence');
  assert.ok(!lines(r).some((l) => l.startsWith('accepted') && l.includes('x/T2')), 'a Case that only points at the Defect is not accepted by that pointer');
  // A Case that turned GREEN stays visible beside its acceptance, and nothing here voids or removes it.
  assert.ok(lines(check(d, [rec('x/T1', 'GREEN')])).includes('accepted x/D1 x/T1 GREEN'), 'an accepted Case that is GREEN shows GREEN');
  assert.ok(lines(check(d, [])).includes('accepted x/D1 x/T1 UNKNOWN'), 'no record shows UNKNOWN, never RED');
  // Without the list nothing is accepted, whatever points at the Defect.
  assert.ok(!lines(check(d, [rec('x/T1', 'RED')], false)).some((l) => l.startsWith('accepted')), 'no accept list handed over, nothing accepted');
  // The list is read only and the script knows no path of it.
  assert.equal(readFileSync(join(d, 'instance', 'accepted.json'), 'utf8'), before, 'the script never writes the accept list');
  assert.ok(!/known-red|accepted\.json|\.kaal|engineering\//.test(readFileSync(script, 'utf8')), 'the script names no path or file of the list: the caller hands it over');
}
