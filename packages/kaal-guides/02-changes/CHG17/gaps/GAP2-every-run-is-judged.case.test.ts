/*---
id: TC66
guid: e8e0fe5f-e52a-4b5c-954e-571a6c6fa7e0
verifies: [510d9d92-c6db-4ce2-94fc-0ed2ae92eee8]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { benchmarkJson, evalFolder, gradingJson, runJson, timingJson } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

// The definition has arms A and B (the fixture). The older run holds only a cell of another arm; the latest is complete.
const cells = (run: string, arms: string[]) => ({
  [`${run}/run.json`]: runJson(), [`${run}/benchmark.json`]: benchmarkJson(),
  ...Object.fromEntries(arms.flatMap((a) => [[`${run}/${a}/1/grading.json`, gradingJson()], [`${run}/${a}/1/timing.json`, timingJson()]])),
});

test('GAP2: an older, incomplete run is history: the latest complete run decides', () => {
  const dir = evalFolder({ ...cells('runs/261209-01', ['A']), ...cells('runs/261210-01', ['A', 'B']) });
  const r = run(['verify', 'eval', dir]);
  const result = lastResult(r.stdout);
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
});

test('GAP2: an incomplete latest run is still UNKNOWN', () => {
  const dir = evalFolder({ ...cells('runs/261209-01', ['A', 'B']), ...cells('runs/261210-01', ['A']) });
  const r = run(['verify', 'eval', dir]);
  assert.equal(lastResult(r.stdout)?.outcome, 'UNKNOWN');
  assert.equal(r.status, 2);
});
