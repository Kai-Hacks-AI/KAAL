/*---
id: TC66
guid: e8e0fe5f-e52a-4b5c-954e-571a6c6fa7e0
verifies: [510d9d92-c6db-4ce2-94fc-0ed2ae92eee8]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { benchmarkJson, definition, evalFolder, gradingJson, runJson, timingJson } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

// The definition has arms A and B (the fixture). A run folder holds its own snapshot of the definition it ran under.
const DEFINITION = JSON.stringify(definition());
const sri = (text: string) => 'sha512-' + createHash('sha512').update(text).digest('base64');
const cells = (name: string, arms: string[], snapshot: string | null = DEFINITION, recorded: string | null = snapshot === null ? null : sri(snapshot)) => ({
  [`${name}/run.json`]: runJson(recorded === null ? {} : { definition: { guid: '8c1b6a0e-5d3f-4a62-9d0e-3f1b7c2a9e11', digest: recorded } }),
  [`${name}/benchmark.json`]: benchmarkJson(),
  ...(snapshot === null ? {} : { [`${name}/evals.json`]: snapshot }),
  ...Object.fromEntries(arms.flatMap((a) => [[`${name}/${a}/1/grading.json`, gradingJson()], [`${name}/${a}/1/timing.json`, timingJson()]])),
});
const verify = (files: Record<string, string | null>) => {
  const r = run(['verify', 'eval', evalFolder(files)]);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code) };
};

test('GAP2: an older run is history; the latest complete run, made under the current definition, decides', () => {
  const v = verify({ ...cells('runs/261209-01', ['A']), ...cells('runs/261210-01', ['A', 'B']) });
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('GAP2: an incomplete latest run is still UNKNOWN', () => {
  const v = verify({ ...cells('runs/261209-01', ['A', 'B']), ...cells('runs/261210-01', ['A']) });
  assert.equal(v.outcome, 'UNKNOWN');
  assert.equal(v.exit, 2);
});

test('GAP2: a latest run with no snapshot, or made under another definition, is UNKNOWN RUN_DEFINITION_CHANGED', () => {
  const changed = JSON.stringify(definition({ expectedUnknown: ['REQ2'] }));
  for (const files of [cells('runs/261210-01', ['A', 'B'], null), cells('runs/261210-01', ['A', 'B'], changed)]) {
    const v = verify(files);
    assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
    assert.ok(v.codes.includes('RUN_DEFINITION_CHANGED'), `${v.codes}`);
  }
});

test('GAP2: an earlier run stays attributable: a snapshot that contradicts its recorded digest is FAIL', () => {
  const forged = cells('runs/261209-01', ['A', 'B'], DEFINITION, sri('another definition'));
  const v = verify({ ...forged, ...cells('runs/261210-01', ['A', 'B']) });
  assert.equal(v.outcome, 'FAIL', JSON.stringify(v));
  assert.equal(v.exit, 1);
});
