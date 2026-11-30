// Case controls/T1949 tests: controls/F256
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const refs = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1949';
export const tests = ['controls/F256'];
export const title = 'red-cases.md names the function and its inputs, says a red is observed and never declared, says why a red is listed and who adds to the list are not the library\'s, tells a consumer to hand over plain ids, names no reason and no record or path, and is reached from modes.md';
export async function run() {
  assert.ok(existsSync(join(refs, 'red-cases.md')), 'references/red-cases.md is absent');
  const doc = readFileSync(join(refs, 'red-cases.md'), 'utf8');
  for (const w of ['judgeRedRatchet', 'observed', 'baseline', 'previous', 'complete', 'UNKNOWN', 'run-incomplete', 'listed-case-absent', 'stale-allowance', 'new-finding', 'baseline-grew']) assert.ok(doc.includes(w), `red-cases.md does not name ${w}`);
  assert.match(doc, /a red is observed[^.\n]*never (declared|read from)/i, 'it does not say that a red is observed and never declared');
  assert.match(doc, /not the library's to say/i, 'it does not say that the reason and the list are not the library\'s to say');
  assert.match(doc, /consumer hands over plain (Case )?ids/i, 'it does not tell a consumer to hand over plain ids');
  assert.doesNotMatch(doc, /\b(planned|known|regression|PLAN)\b/, 'it names a reason a red is accepted');
  assert.doesNotMatch(doc, /\b[CITF]\d{2,}\b|\bCTL\d+\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai/, 'it names a record, a control or a path of this repository');
  const modes = readFileSync(join(refs, 'modes.md'), 'utf8');
  assert.ok(modes.includes('red-cases.md'), 'modes.md does not lead to red-cases.md');
}
