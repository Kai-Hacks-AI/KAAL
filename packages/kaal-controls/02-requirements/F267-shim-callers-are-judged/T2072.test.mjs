// Case controls/T2072 tests: controls/F267
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2072';
export const tests = ['controls/F267'];
export const title = 'shim-callers.md states the judge and its input, the finding, the two reasons, that an incomplete scan is never a pass, and the ratchet to zero, and names no capability, record, control or path';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/references/shim-callers.md');
  assert.ok(existsSync(file), 'references/shim-callers.md is absent');
  const text = readFileSync(file, 'utf8');
  for (const [what, re] of [
    ['the judge', /judgeShimCallers\(\{ complete, shims, files \}\)/],
    ['that the judge reads no file', /reads no file[^.]*caller reads the files/i],
    ['the finding', /text `path>shim`, so it names the caller and the shim/i],
    ['that a shim is not its own caller', /never a caller of itself/i],
    ['the reason of a failure', /`shim-caller`/],
    ['the two reasons', /`could-not-judge`[\s\S]*`scan-incomplete`/],
    ['that an incomplete scan is never a pass', /UNKNOWN, never a pass/i],
    ['the ratchet over plain ids', /plain ids[\s\S]*only shrink/i],
    ['the end at zero', /ratchet is spent[\s\S]*shim is deleted/i],
  ]) assert.match(text, re, `shim-callers.md does not state ${what}`);
  assert.doesNotMatch(text, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+/, 'shim-callers.md names a capability, a record, a control or a path');
}
