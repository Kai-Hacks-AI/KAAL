// Case defect/T1248 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
export const id = 'defect/T1248';
export const tests = ['defect/F5'];

const R = 'r1';
function fixture() {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'schema-'));
  for (const sub of ['defects', 'cases']) mkdirSync(join(d, sub));
  writeFileSync(join(d, 'defects', 'x-D1.md'), '---\nid: x/D1\n---\n# x/D1\n');
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D1\n');
  writeFileSync(join(d, 'records.json'), '[{"case":"x/T1","run":"1","revision":"r1","outcome":"RED","complete":true}]');
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'a', defects: join(d, 'defects'), architecture: [], cases: [join(d, 'cases')] }]));
  return d;
}
const check = (d, list) => {
  writeFileSync(join(d, 'accepted.json'), JSON.stringify(list));
  return spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R, '--accepted', join(d, 'accepted.json')], { encoding: 'utf8' });
};
const lines = (r) => r.stdout.split('\n').filter(Boolean);
const entries = [{ id: 'x/T1', reference: 'x/D1' }];

export const title = 'an accept list whose schema is not kaal-controls/red-list@1 is refused whole, and nothing in it is accepted';
export async function run() {
  const d = fixture();
  const ok = check(d, { schema: 'kaal-controls/red-list@1', entries });
  assert.equal(ok.status, 0, 'a list with the shared schema is no failure');
  assert.ok(lines(ok).includes('accepted x/D1 x/T1 RED'), 'and its entry is accepted');
  for (const [what, list] of [
    ['a missing schema', { entries }],
    ['another schema name', { schema: 'kaal-defect/known-red', entries }],
    ['another schema version', { schema: 'kaal-controls/red-list@2', entries }],
    ['a schema that is not a string', { schema: 5, entries }],
  ]) {
    const r = check(d, list);
    assert.equal(r.status, 2, `${what} is refused with exit 2`);
    assert.ok(lines(r).some((l) => l.startsWith('refused schema')), `${what} prints a refused schema line`);
    assert.ok(!lines(r).some((l) => l.startsWith('accepted')), `${what}: nothing in the list is accepted`);
  }
}
