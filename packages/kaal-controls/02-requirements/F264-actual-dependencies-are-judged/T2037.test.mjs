// Case controls/T2037 tests: controls/F264
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2037';
export const tests = ['controls/F264'];
export const title = 'dependencies.md states what a route is, the judge and its input, that the finding names both capabilities, that an incomplete scan is UNKNOWN, and the ratchet with plain ids, and names no capability, record, control or path';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/references/dependencies.md');
  assert.ok(existsSync(file), 'references/dependencies.md is absent');
  const text = readFileSync(file, 'utf8');
  for (const [what, re] of [
    ['the routes it covers', /declared dependency[\s\S]*import[\s\S]*relative path[\s\S]*sibling[\s\S]*read outside/i],
    ['the judge', /judgeDependencies\(\{ complete, capabilities, allowed, routes \}\)/],
    ['that the scanner is the caller\'s', /scanner[^.]*is the caller's/i],
    ['that a library is never a finding', /third-party library[^.]*never a finding/i],
    ['that a finding names both capabilities and the route', /text `from>to:via`, so it names both capabilities and the route/i],
    ['that a second route between a listed pair is a new finding', /second route between a pair that is already listed is a new finding/i],
    ['what via is', /`via` is the scanner's stable name for the route[^.]*never a line number/i],
    ['the two reasons', /`dependency`[\s\S]*`could-not-judge`[\s\S]*`scan-incomplete`/],
    ['that an incomplete scan is never a pass', /UNKNOWN, never a pass/i],
    ['the ratchet over plain ids', /plain ids[\s\S]*only shrink/i],
  ]) assert.match(text, re, `dependencies.md does not state ${what}`);
  assert.doesNotMatch(text, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+/, 'dependencies.md names a capability, a record, a control or a path');
}
