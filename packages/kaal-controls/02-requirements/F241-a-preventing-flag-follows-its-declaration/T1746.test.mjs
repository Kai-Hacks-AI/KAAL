// Case controls/T1746 tests: controls/F241
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/controls/flags.json');
const scripts = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts');
export const id = 'controls/T1746';
export const tests = ['controls/F241'];
export const title = 'C183 acceptance: the eight entries of release/CTL40 and release/CTL41 at Collecting, Hotfixing, Promoting and Wiring stand on';
// Acceptance evidence of controls/C183, parked red until its DO. It is NOT an enduring rule: the DO removes this Case and records the result in change.md, so a later flip back or on does not break the suite.
export async function run() {
  assert.ok(existsSync(FILE), 'flags.json is absent');
  const { parseFlags } = await import(pathToFileURL(join(scripts, 'flags.mjs')).href);
  const { flagState } = await import(pathToFileURL(join(scripts, 'stamp.mjs')).href);
  const entries = parseFlags(readFileSync(FILE, 'utf8'));
  for (const control of ['release/CTL40', 'release/CTL41']) for (const place of ['Collecting', 'Hotfixing', 'Promoting', 'Wiring']) {
    const hit = entries.find((x) => x.control === control && x.place === place);
    assert.ok(hit, `${control}@${place} has no entry`);
    assert.equal(flagState(hit.value), 'PREVENTING', `${control}@${place} is not on`);
  }
}
