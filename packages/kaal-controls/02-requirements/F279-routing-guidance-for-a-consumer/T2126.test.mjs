// Case controls/T2126 tests: controls/F279
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/merge-route.md'), 'utf8');
const section = (ref.split(/^## Adopting it\s*$/m)[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2126';
export const tests = ['controls/F279'];
export const title = 'the ratchet subject is the allowance, not the history: a past direct merge is evidence, the listed kinds shrink to zero, and a kind that must stay is not a ratchet';
export async function run() {
  assert.notEqual(section, '', 'merge-route.md has no section "Adopting it"');
  for (const [what, re] of [
    ['that a past direct merge is evidence and never a finding', /cannot be undone[^.]*evidence and never a finding/i],
    ['that the record is never edited', /record is never edited/i],
    ['the allowance as the subject', /allowance, the kinds listed in `policy\.direct`/],
    ['the baseline that only shrinks', /baseline that may only shrink/i],
    ['that a added kind fails', /kind added to the policy is a new id and fails/i],
    ['that a removed kind is a stale allowance', /kind removed is a stale allowance to retire/i],
    ['the end at zero', /ratchet is spent and retires into the Route gate alone/i],
    ['that a kind that must stay is not a ratchet', /always merge directly[^.]*ratchet is not the right tool/i],
  ]) assert.match(section, re, `Adopting it does not state ${what}`);
  const { judgeMergeRoute } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/merge-route.mjs')).href);
  const { judgeRun } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/ratchet.mjs')).href);
  const baseline = ['docs', 'repair'];
  const judge = (policy) => judgeRun({ findings: [...policy.direct].sort(), baseline, previous: baseline });
  assert.equal(judge({ direct: ['repair', 'docs'] }).verdict, 'PASS', 'the listed allowance does not pass the ratchet');
  assert.notEqual(judge({ direct: ['docs', 'repair', 'feature'] }).verdict, 'PASS', 'a kind added to the policy passes the ratchet');
  assert.deepEqual(judge({ direct: ['repair'] }).stale, ['docs'], 'a removed kind is not a stale allowance');
  assert.equal(judgeRun({ findings: [], baseline: [], previous: [] }).verdict, 'PASS', 'an empty allowance does not pass the spent ratchet');
  assert.equal(judgeMergeRoute({ complete: true, kind: 'feature', route: 'direct', policy: { direct: [] } }).verdict, 'FAIL', 'with no kind allowed the gate does not fail a direct merge');
}
