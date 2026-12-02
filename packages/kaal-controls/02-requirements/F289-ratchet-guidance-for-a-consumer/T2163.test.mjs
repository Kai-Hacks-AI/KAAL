// Case controls/T2163 tests: controls/F289
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2163';
export const tests = ['controls/F289'];
export const title = 'ratchet.md says who owns the judges, the guidance, the check, the evidence, the baseline, the composition and the enforcement, names the hosting layer for mechanics, and names no capability, record, control, path or platform';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/references/ratchet.md')), 'references/ratchet.md is absent');
  const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/ratchet.md'), 'utf8');
  const owns = (ref.split(/^## Who owns what\s*$/m)[1] ?? '').split(/^## /m)[0];
  assert.notEqual(owns, '', 'ratchet.md has no section "Who owns what"');
  for (const [what, re] of [
    ['that the library owns the judges and this guidance', /judges and this guidance belong to the library/i],
    ['that the consumer owns the check and its finding names', /own the check and its stable finding names/i],
    ['that the consumer owns the evidence, the baseline, the composition and the enforcement', /collecting the evidence, where the baseline and its history live, the composition of the Controls above, and the enforcement/i],
    ['that platform mechanics come through the hosting layer', /mechanics of a platform come through the hosting layer/i],
  ]) assert.match(owns, re, `Who owns what does not state ${what}`);
  assert.doesNotMatch(ref, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+|\bKAAL\b|GitHub|workflow|ruleset|pull request|hotfix|Hotfix|WIRE|Promot/, 'ratchet.md names a capability, a record, a control, a path or a platform');
}
