// Case release/T1810 tests: release/C206. The delivery check does not count a declared companion as a solution path. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1810';
export const tests = ['release/C206'];
export const title = 'delivery next to the two declared companions is not mixed; a solution path next to them still is';
export async function run() {
  const { deliveryMixed } = await import(pathToFileURL(join(repo, 'engineering/change-isolation/check.mjs')).href);
  const BP = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/baseline.json';
  const HP = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/history.jsonl';
  const locations = { roots: ['.github'], wirable: ['.github'], files: ['package.json'], companions: [{ path: BP, shape: 'baseline-list' }, { path: HP, shape: 'history-line' }] };
  const read = () => locations;
  assert.deepEqual(deliveryMixed(['.github/workflows/old.yml', BP, HP], { read }), [], 'delivery with its companions is reported as mixed');
  assert.deepEqual(deliveryMixed([BP, HP], { read }), [], 'the companions alone are reported');
  const out = deliveryMixed(['.github/workflows/old.yml', BP, 'engineering/x.md'], { read });
  assert.equal(out.length, 1, 'a solution path next to delivery and a companion is not reported exactly once');
  assert.match(out[0], /engineering\/x\.md/);
  assert.equal(deliveryMixed(['.github/workflows/old.yml', 'engineering/release-management/04-controls/CTL21/baseline.json'], { read }).length, 1, 'a file that is not declared a companion counts as solution');
}
