// Case controls/T2023 tests: controls/F262
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const refs = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T2023';
export const tests = ['controls/F262'];
export const title = 'How it ends in modes.md states the loop once: zero is the cue and the ratchet still passes, judgeSpent is the detective control, the retirement change keeps the history, judgeRetirement judges it with its four reasons, and nothing names a kind, record or path';
export async function run() {
  assert.ok(existsSync(join(refs, 'modes.md')), 'references/modes.md is absent');
  const doc = readFileSync(join(refs, 'modes.md'), 'utf8');
  assert.equal(doc.split(/^## How it ends$/m).length, 2, 'modes.md has no single section "## How it ends"');
  const sec = doc.split(/^## How it ends$/m)[1].split(/^## /m)[0];
  for (const w of ['`spent`', 'judgeSpent', 'spent-not-retired', 'judgeRetirement', 'retired-early', 'history-removed', 'history-incomplete', 'history-invalid', 'baseline-source:', 'owner:', 'exit:', 'strategy: ratchet']) assert.ok(sec.includes(w), `the section does not name ${w}`);
  assert.match(sec, /then: `?'?preventive/, 'it does not name then: preventive');
  assert.match(sec, /ratchet itself still passes/i, 'it does not say that the ratchet itself still passes');
  assert.match(sec, /detective/i, 'it does not say that judgeSpent is a detective control');
  assert.match(sec, /one (detective )?control for all ratchets/i, 'it does not say there is one control for all ratchets');
  assert.match(sec, /plain list/i, 'it does not say the output is a plain list');
  assert.match(sec, /keeps the history, which ends at 0/i, 'it does not say that the history stays');
  assert.match(sec, /ends? at 0|ending at 0/i, 'it does not say that the history ends at 0');
  assert.match(sec, /never zero/i, 'it does not say that an unreadable input is never zero');
  assert.doesNotMatch(sec, /someone must notice an empty baseline/i, 'it still leaves the noticing to someone');
  assert.doesNotMatch(sec, /\b(planned|known|regression|PLAN)\b/, 'the section names a kind of red or a PLAN');
  assert.doesNotMatch(sec, /\b[CITF]\d{2,}\b|\bCTL\d+\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai/, 'the section names a record, a control or a path of this repository');
  assert.doesNotMatch(sec, /drift/i, 'the section names drift');
}
