// Case defect/T2263 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
export const id = 'defect/T2263';
export const tests = ['defect/F5'];
export const title = 'a Case redirected to another valid Defect is refused as redirected, never carried: the existence of a Defect does not prove unchanged authorization';
export async function run() {
  // x/T1 was authorized for x/D1, but its first line now points at x/D2, a Defect that also has a record.
  const d = fixture();
  writeFileSync(join(d, 'defects', 'x-D2.md'), '---\nid: x/D2\n---\n# x/D2\n');
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D2\n');
  const r = run1(d, [rec('RED')], '--known');
  assert.equal(r.status, 2, 'a redirected entry is refused, not accepted by the existence of both Defects');
  assert.ok(lines(r).includes('refused redirected x/D1 x/T1'), 'the redirection is named, so the consumer treats the entry as new and asks for authorization again');
  assert.ok(!lines(r).some((l) => l.startsWith('known')), 'nothing is known for a redirected Case');
  // While discovery is incomplete and the Case cannot be found, its context is UNKNOWN: the entry is unverified, never known.
  const places = JSON.parse(readFileSync(join(d, 'places.json'), 'utf8'));
  places[0].cases.push(join(d, 'missing'));
  writeFileSync(join(d, 'places.json'), JSON.stringify(places));
  rmSync(join(d, 'cases', 'T1.test.mjs'));
  const u = run1(d, [rec('RED')], '--known');
  assert.ok(lines(u).some((l) => l.startsWith('unverified') && l.includes('x/T1')), 'a Case not found beside an unreadable location is unverified');
  assert.ok(!lines(u).includes('known x/D1 x/T1 RED'), 'an unknown context is never known');
}
