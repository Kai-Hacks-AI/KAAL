// Case release/T1900 tests: release/C223. The plain Branching source carries the two properties of release/D12 and keeps its entries. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1900';
export const tests = ['release/C223'];
export const title = 'the plain Branching source holds the newest event and reads the auto-merge method when the run judges, and keeps its entries, aggregator and permissions';
export async function run() {
  const { newestEventDecides, autoMergeFromEvent, autoMergeReadAtRun } = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/wiring/T1320.test.mjs')).href);
  const text = readFileSync(join(repo, 'engineering/release-management/05-src/wiring/workflows/branching-plain.yml'), 'utf8');
  assert.equal(newestEventDecides(text), true, 'an older event\'s run can finish after a newer one and leave its failure as the verdict');
  assert.equal(autoMergeReadAtRun(text), true, 'the auto-merge method is not read from the pull request when the run judges');
  assert.equal(autoMergeFromEvent(text), false, 'the verdict judges the auto-merge method the event carried');
  assert.match(text, /^\s+group: branching-plain-\$\{\{ github\.event\.pull_request\.number \}\}\s*$/m, 'the group must name the plain workflow: a group is shared across workflows, and the legacy group would cancel the required run');
  const code = text.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
  for (const name of ['Branching: freshness (plain pull_request)', 'Branching: synchronization (plain pull_request)', 'Branching: auto-merge (plain pull_request)']) assert.ok(code.includes(`name: "${name}"`), `the entry ${name} is gone`);
  assert.match(code, /^\s+name: Branching$/m);
  assert.match(code, /needs: \[freshness, synchronization, auto-merge\]/);
  assert.match(code, /EXPECTED: "freshness synchronization auto-merge"/);
  assert.match(code, /^permissions:\n  contents: read\n/m);
  assert.doesNotMatch(code, /pull_request_target/);
}
