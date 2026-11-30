// Case release/T1927 tests: release/C230. Release's parked Cases run or leave. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const root = join(repo, 'engineering/release-management');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export const id = 'release/T1927';
export const tests = ['release/C230'];
export const title = 'only T85 and T86 stay parked in release-management, named, and the T85 assertion is carried in the C5 transition; T1123, T583 and the twelve delivered Cases run';
export async function run() {
  const parked = walk(root).filter((p) => p.endsWith('.red.mjs') && !p.includes('/00-changes/C230-')).map((p) => p.split('/').pop().replace('.red.mjs', '')).sort();
  assert.deepEqual(parked, ['T85', 'T86'], `still parked: ${parked.join(', ')}`);
  const transition = readFileSync(join(root, '00-changes/C5-analyze-vulnerabilities/transition.md'), 'utf8');
  assert.match(transition, /dependency-review\.yml is still present/, 'the T85 criterion is not carried in the C5 transition');
}
