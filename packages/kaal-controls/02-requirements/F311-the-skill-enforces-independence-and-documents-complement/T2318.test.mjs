// Case controls/T2318 tests: controls/F311
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
export const id = 'controls/T2318';
export const tests = ['controls/F311'];
export const title = "the check of the published Skill (T777) enforces independence, a repository path and a dependency beyond Foundation and Hosting, and no longer prohibits the word KAAL";
export async function run() {
  const src = readFileSync(join(pkg, '02-requirements/F21-control-check/T777.test.mjs'), 'utf8');
  const scan = (src.match(/const scan = [^\n]*/) ?? [''])[0];
  assert.notEqual(scan, '', 'T777 has no scan of the published Skill');
  assert.doesNotMatch(scan, /\\bKAAL\\b/, 'T777 still prohibits the word KAAL');
  assert.match(scan, /engineering\\\/\|packages\\\/\|\\\.github/, 'T777 no longer refuses a repository path');
  assert.match(src, /kaal-\(\?!controls\|foundation\|hosting\)/, 'T777 no longer refuses a dependency beyond Foundation and Hosting');
}
