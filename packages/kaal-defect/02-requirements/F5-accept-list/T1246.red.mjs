// Case defect/T1246 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
export const id = 'defect/T1246';
export const tests = ['defect/F5'];

const R = 'r1';
function fixture(extraCases = ['cases']) {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'refused-'));
  for (const sub of ['defects', 'cases']) mkdirSync(join(d, sub));
  writeFileSync(join(d, 'defects', 'x-D1.md'), '---\nid: x/D1\n---\n# x/D1\n');
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D1\n');
  writeFileSync(join(d, 'cases', 'T3.test.mjs'), '// Case x/T3 tests: x/D2\n');
  writeFileSync(join(d, 'cases', 'T4.red.mjs'), '// Case x/T4 tests: x/D1\n');
  writeFileSync(join(d, 'records.json'), '[]');
  const caseDirs = extraCases.map((c) => join(d, c));
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'a', defects: join(d, 'defects'), architecture: [], cases: caseDirs }]));
  return d;
}
const shape = (l) => (Array.isArray(l) ? { schema: 'kaal-controls/red-list@1', entries: l.map((e) => ({ id: e.case, reference: e.defect })) } : l);
const check = (d, accepted) => {
  writeFileSync(join(d, 'accepted.json'), typeof accepted === 'string' ? accepted : JSON.stringify(shape(accepted)));
  return spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R, '--accepted', join(d, 'accepted.json')], { encoding: 'utf8' });
};
const lines = (r) => r.stdout.split('\n').filter(Boolean);

export const title = 'an accept entry that is not valid is refused with its reason, a valid entry beside it still counts, and unverified discovery never refuses falsely';
export async function run() {
  const d = fixture();
  const r = check(d, [
    { defect: 'x/D1', case: 'x/T1' },
    { defect: 'x/D1', case: 'x/T1' },
    { defect: 'x/D9', case: 'x/T1' },
    { defect: 'x/D1', case: 'x/T3' },
    { defect: 'x/D1', case: 'x/T4' },
    { defect: 5 },
  ]);
  assert.notEqual(r.status, 0, 'a refused entry does not exit as a clean check');
  const out = lines(r);
  assert.ok(out.includes('accepted x/D1 x/T1 UNKNOWN'), 'the valid entry is still accepted beside the refused ones');
  assert.ok(out.includes('refused duplicate x/D1 x/T1'), 'a repeated entry is refused as a duplicate');
  assert.ok(out.includes('refused no-defect-record x/D9 x/T1'), 'a Defect with no record is refused');
  assert.ok(out.includes('refused case-does-not-point-at-defect x/D1 x/T3'), 'a Case that points at another Defect is refused');
  assert.ok(out.includes('refused case-not-runnable x/D1 x/T4'), 'a parked .red.mjs Case is never run and so cannot be accepted');
  assert.ok(out.some((l) => l.startsWith('refused malformed')), 'an entry without a defect and a case is refused as malformed');
  // A list that is not a list, or not JSON at all, is refused whole.
  for (const bad of ['{"defect":"x/D1"}', 'not json']) {
    const b = check(fixture(), bad);
    assert.notEqual(b.status, 0, `a malformed list (${bad}) is refused`);
    assert.ok(lines(b).some((l) => l.startsWith('refused malformed list') || l.startsWith('incomplete accepted')), 'and says so');
  }
  // While discovery is incomplete, a record or pointer that is not found may sit in the location that could not be read: unverified, not refused.
  const u = fixture(['cases', 'cases-gone']);
  const ur = check(u, [{ defect: 'x/D1', case: 'x/T9' }]);
  assert.notEqual(ur.status, 0);
  assert.ok(lines(ur).includes('unverified case-does-not-point-at-defect x/D1 x/T9'), 'a missing pointer is unverified while a Cases location is unavailable');
  assert.ok(!lines(ur).some((l) => l.startsWith('refused case-does-not-point')), 'and not refused');
  assert.ok(lines(ur).some((l) => l.startsWith('incomplete cases ')), 'beside the incomplete discovery that explains it');
}
