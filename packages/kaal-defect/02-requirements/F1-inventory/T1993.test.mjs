// Case defect/T1993 tests: defect/F1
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
export const id = 'defect/T1993';
export const tests = ['defect/F1'];
export const title = 'a Case named only in a record tests list counts for nothing: the link is the Case header';
export async function run() {
  // x/T1 is GREEN with complete evidence, but no Case file points at x/D1; only the record claims it does.
  const d = fixture({ defects: { 'x/D1': ['x/T1'] }, records: [rec('x/T1', 'GREEN')] });
  const r = check(d);
  assert.ok(lines(r).includes('unknown x/D1'), 'a Defect with no pointing Case is unknown, whatever its record claims');
  assert.ok(!lines(r).some((l) => l.includes('answered')), 'nothing is answered from a tests list');
  assert.ok(lines(r).includes('stray tests x/D1'), 'the claim is reported as a stray');
}
