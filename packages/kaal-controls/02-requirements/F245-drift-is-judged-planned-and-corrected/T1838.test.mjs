// Case controls/T1838 tests: controls/F245
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const GUIDE = join(pkg, 'skills/kaal-controls/references/drift.md');
export const id = 'controls/T1838';
export const tests = ['controls/F245'];
export const title = 'the Skill guides the drift strategy setup-agnostically: it defines drift in one sentence, names pinned, audit, correcting and outdated and the three functions, says the library plans and never acts and that the corrective act runs under an identity of its own, and says UNKNOWN is never clean, and names the anti-pattern DRIFT';
export async function run() {
  assert.ok(existsSync(GUIDE), 'skills/kaal-controls/references/drift.md is absent');
  const guide = readFileSync(GUIDE, 'utf8');
  assert.ok(guide.includes('live state differs from the SHA-pinned declaration'), 'drift is not defined in the one sentence');
  for (const term of ['judgeDrift', 'judgeDriftSet', 'judgeCorrected', 'pinned', 'audit', 'correcting', 'outdated', 'census', 'explicit', 'identity']) assert.ok(guide.includes(term), `drift.md does not name ${term}`);
  assert.match(guide, /library plans and judges; it never acts/, 'drift.md says the library never acts');
  assert.match(guide, /under an identity of its own/, 'drift.md says the correction runs under its own identity');
  assert.match(guide, /UNKNOWN[^.]*never[^.]*(clean|pass)/i, 'drift.md says UNKNOWN is never clean');
  assert.ok(guide.includes('Deployed Reality Ignores Filed Truth'), 'drift.md does not name the anti-pattern DRIFT');
  assert.doesNotMatch(guide, /OutOfSync|out-of-sync|out of sync/i, 'drift.md uses a word the naming research ruled out');
  assert.doesNotMatch(guide, /KAAL|\.github|GitHub|workflow|ruleset/i, 'drift.md is setup-agnostic');
}
