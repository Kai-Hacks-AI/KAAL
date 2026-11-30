// Case defect/T1994 tests: defect/F1
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const script = join(root, 'packages/kaal-defect/skills/kaal-defect/scripts/known-defects.mjs');
const R = 'r1';
// One context: Defect records (with an optional stray `tests` field), and Cases whose first line points at a Defect.
function fixture({ defects, cases = {}, records = [] }) {
  assert.ok(existsSync(script), 'the script scripts/known-defects.mjs is absent');
  const d = mkdtempSync(join(tmpdir(), 'stray-'));
  mkdirSync(join(d, 'defects')); mkdirSync(join(d, 'cases')); mkdirSync(join(d, 'arch'));
  for (const [id, tests] of Object.entries(defects)) {
    const rec = { id, expected: 'x', observed: 'y', ...(tests ? { tests } : {}) };
    writeFileSync(join(d, 'defects', id.replace('/', '-') + '.md'), `---\nid: ${id}\n---\n# ${id}\n\n\`\`\`json\n${JSON.stringify(rec, null, 2)}\n\`\`\`\n`);
  }
  for (const [c, target] of Object.entries(cases)) writeFileSync(join(d, 'cases', `T${c.split('T')[1]}.test.mjs`), `// Case ${c} tests: ${target}\n`);
  writeFileSync(join(d, 'records.json'), JSON.stringify(records));
  writeFileSync(join(d, 'places.json'), JSON.stringify([{ context: 'ctx', defects: join(d, 'defects'), architecture: [join(d, 'arch')], cases: [join(d, 'cases')] }]));
  return d;
}
const rec = (c, outcome) => ({ case: c, run: '1', revision: R, outcome, complete: true });
const check = (d) => spawnSync(process.execPath, [script, '--places', join(d, 'places.json'), '--records', join(d, 'records.json'), '--revision', R], { encoding: 'utf8' });
const lines = (r) => r.stdout.split('\n').filter(Boolean);
export const id = 'defect/T1994';
export const tests = ['defect/F1'];
export const title = 'the state comes from the Cases that point at the Defect alone, beside a stray tests list that disagrees';
export async function run() {
  // The record lists a GREEN Case; the Case that really points at it is RED.
  const d = fixture({ defects: { 'x/D1': ['x/T1'] }, cases: { 'x/T2': 'x/D1' }, records: [rec('x/T1', 'GREEN'), rec('x/T2', 'RED')] });
  const r = check(d);
  assert.ok(lines(r).includes('confirmed x/D1'), 'the RED Case that points at the Defect confirms it');
  assert.ok(lines(r).includes('  x/T2 RED'), 'only the pointing Case is listed beside the state');
  assert.ok(!lines(r).some((l) => l.includes('x/T1 ')), 'a Case named only in the record is not listed');
  assert.ok(lines(r).includes('stray tests x/D1'), 'the disagreement is reported, not hidden');
}
