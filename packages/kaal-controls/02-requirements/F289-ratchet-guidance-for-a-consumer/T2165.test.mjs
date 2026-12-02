// Case controls/T2165 tests: controls/F289
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2165';
export const tests = ['controls/F289'];
export const title = 'ratchet.md says that Ratchet is independent of Routing and every other strategy and prescribes none, and that UNKNOWN never becomes a pass or a verified empty result';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/references/ratchet.md')), 'references/ratchet.md is absent');
  const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/ratchet.md'), 'utf8');
  const standing = (ref.split(/^## Standing alone\s*$/m)[1] ?? '').split(/^## /m)[0];
  assert.notEqual(standing, '', 'ratchet.md has no section "Standing alone"');
  for (const [what, re] of [
    ['that Ratchet is independent of Routing and of every other strategy', /independent of Routing and of every other strategy/i],
    ['that it prescribes none and none prescribes it', /prescribes none, and none prescribes it/i],
    ['that UNKNOWN never becomes a pass or a verified empty result', /UNKNOWN never becomes a pass or a verified empty result/i],
    ['that a missing reference is never an empty one', /missing reference is never an empty one/i],
  ]) assert.match(standing, re, `Standing alone does not state ${what}`);
}
