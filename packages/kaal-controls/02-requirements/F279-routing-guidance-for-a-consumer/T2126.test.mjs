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
export const title = 'Routing is adopted standalone: an allowed direct route is not a finding, history is evidence, and Ratchet is only an optional complementary strategy that is not prescribed';
export async function run() {
  assert.notEqual(section, '', 'merge-route.md has no section "Adopting it"');
  for (const [what, re] of [
    ['that an allowed direct route is compliant and not a finding', /direct route that the policy allows is compliant[^.]*not a finding/i],
    ['that a past direct merge is audit evidence and never edited', /direct merge in the past[^.]*audit evidence[^.]*never edited/i],
    ['that Ratchet is an independent strategy a consumer may compose', /Ratchet is an independent strategy[^.]*may compose/i],
    ['that it applies only to reducible noncompliance the consumer identifies', /consumer identifies[^.]*noncompliance that can be reduced/i],
  ]) assert.match(section, re, `Adopting it does not state ${what}`);
  assert.doesNotMatch(section, /allowance|baseline|spent|retires/i, 'Adopting it prescribes a ratchet over an allowance, or an end at no direct route');
  const { judgeMergeRoute } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/merge-route.mjs')).href);
  const policy = { direct: ['repair'] };
  const allowed = judgeMergeRoute({ complete: true, kind: 'repair', route: 'direct', policy });
  assert.deepEqual([allowed.verdict, allowed.findings], ['PASS', []], 'an allowed direct route is a finding');
  const refused = judgeMergeRoute({ complete: true, kind: 'feature', route: 'direct', policy });
  assert.equal(refused.verdict, 'FAIL', 'a direct merge of a kind that may not does not fail');
}
