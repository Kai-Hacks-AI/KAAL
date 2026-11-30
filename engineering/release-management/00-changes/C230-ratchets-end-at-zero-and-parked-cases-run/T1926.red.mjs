// Case release/T1926 tests: release/C230. CTL36 states that it stays a findings ratchet and ends when the last workflow is renamed. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1926';
export const tests = ['release/C230'];
export const title = 'the CTL36 record says it stays a findings ratchet and has no red-Case shape';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/04-controls/CTL36-verify-workflow-names/CTL36.md'), 'utf8');
  assert.match(text, /findings ratchet/i, 'the record does not say it stays a findings ratchet');
  assert.match(text, /no red-Case shape|not a red Case|does not move to red Cases/i, 'the record does not say it has no red-Case shape');
}
