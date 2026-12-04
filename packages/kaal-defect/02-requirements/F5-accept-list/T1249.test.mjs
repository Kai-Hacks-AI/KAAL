// Case defect/T1249 tests: defect/F5
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
export const id = 'defect/T1249';
export const tests = ['defect/F5'];

const R = 'r1';
function fixture() {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'nolist-'));
  for (const sub of ['defects', 'cases']) mkdirSync(join(d, sub));
  writeFileSync(join(d, 'defects', 'x-D1.md'), '---\nid: x/D1\n---\n# x/D1\n');
  writeFileSync(join(d, 'cases', 'T1.test.mjs'), '// Case x/T1 tests: x/D1\n');
  writeFileSync(join(d, 'records.json'), '[]');
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'a', defects: join(d, 'defects'), architecture: [], cases: [join(d, 'cases')] }]));
  return d;
}
const check = (d, text) => {
  writeFileSync(join(d, 'accepted.json'), text);
  return spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R, '--accepted', join(d, 'accepted.json')], { encoding: 'utf8' });
};
const lines = (r) => r.stdout.split('\n').filter(Boolean);

export const title = 'an accept list that is JSON null, empty or any other value than the list object is refused with exit 2, never a silent success';
export async function run() {
  const d = fixture();
  for (const text of ['null', '0', 'false', '""', '[]', '{}', '{"schema":"kaal-controls/red-list@1"}', '{"schema":"kaal-controls/red-list@1","entries":null}', '{"schema":"kaal-controls/red-list@1","entries":{}}']) {
    const r = check(d, text);
    assert.equal(r.status, 2, `the list ${text} is refused with exit 2`);
    assert.ok(lines(r).some((l) => l.startsWith('refused malformed list')), `the list ${text} prints refused malformed list`);
    assert.ok(!lines(r).some((l) => l.startsWith('accepted')), `the list ${text} accepts nothing`);
  }
  // An entries list that is valid and empty accepts nothing and is no failure.
  const empty = check(d, '{"schema":"kaal-controls/red-list@1","entries":[]}');
  assert.equal(empty.status, 0, 'a valid list with no entries is no failure');
  assert.ok(!lines(empty).some((l) => l.startsWith('accepted')), 'and accepts nothing');
}
