/*---
id: TC66
guid: e8e0fe5f-e52a-4b5c-954e-571a6c6fa7e0
verifies: [510d9d92-c6db-4ce2-94fc-0ed2ae92eee8]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { definition, evalFolder, gradingJson, timingJson, GUID } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

// The definition is BASS, built here so the Case does not depend on the shared fixture's arms. A run folder holds its own snapshot of the definition it ran under.
const ARMS = ['bare', 'agents', 'skill', 'script'];
const bass = ARMS.map((id) => ({ id, couldShow: `what ${id} adds`, gives: `what the agent receives at ${id}` }));
// It differs from the shared fixture's default definition, so the fixture leaves each run's snapshot and digest as this Case writes them.
const DEFINITION = JSON.stringify(definition({ arms: bass, binaries: ['kaal-demo'], expectedUnknown: ['REQ9'] }));
const sri = (text: string) => 'sha512-' + createHash('sha512').update(text).digest('base64');
const DIGESTS = { content: 'sha256:' + 'a'.repeat(64), tarball: 'sha256:' + 'b'.repeat(64) };
const cells = (name: string, arms: string[], snapshot: string | null = DEFINITION, recorded: string | null = snapshot === null ? null : sri(snapshot)) => ({
  [`${name}/run.json`]: JSON.stringify({ complete: true, definition: { guid: GUID, ...(recorded === null ? {} : { digest: recorded }) }, digests: DIGESTS }),
  [`${name}/benchmark.json`]: JSON.stringify({ arms: Object.fromEntries(ARMS.map((a) => [a, arms.includes(a) ? { passed: 2, failed: 0, total: 2 } : { passed: 0, failed: 0, total: 0 }])) }),
  ...(snapshot === null ? {} : { [`${name}/evals.json`]: snapshot }),
  ...Object.fromEntries(arms.flatMap((a) => [[`${name}/${a}/1/grading.json`, gradingJson()], [`${name}/${a}/1/timing.json`, timingJson()]])),
});
const verify = (files: Record<string, string | null>) => {
  const r = run(['verify', 'eval', evalFolder({ 'evals.json': DEFINITION, ...files })]);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code) };
};

test('GAP2: an older run is history; the latest complete run, made under the current definition, decides', () => {
  const v = verify({ ...cells('runs/261209-01', ['bare']), ...cells('runs/261210-01', ARMS) });
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('GAP2: an incomplete latest run is still UNKNOWN', () => {
  const v = verify({ ...cells('runs/261209-01', ARMS), ...cells('runs/261210-01', ['bare']) });
  assert.equal(v.outcome, 'UNKNOWN');
  assert.equal(v.exit, 2);
});

test('GAP2: a latest run with no snapshot, or made under another definition, is UNKNOWN RUN_DEFINITION_CHANGED', () => {
  const changed = JSON.stringify(definition({ arms: bass, binaries: ['kaal-demo'], expectedUnknown: ['REQ2'] }));
  for (const files of [cells('runs/261210-01', ARMS, null), cells('runs/261210-01', ARMS, changed)]) {
    const v = verify(files);
    assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
    assert.ok(v.codes.includes('RUN_DEFINITION_CHANGED'), `${v.codes}`);
  }
});

test('GAP2: an earlier run stays attributable: a snapshot that contradicts its recorded digest is FAIL', () => {
  const forged = cells('runs/261209-01', ARMS, DEFINITION, sri('another definition'));
  const v = verify({ ...forged, ...cells('runs/261210-01', ARMS) });
  assert.equal(v.outcome, 'FAIL', JSON.stringify(v));
  assert.equal(v.exit, 1);
});

// A finding of a review is not an order by itself: each has a Case that proves it, here and in TC70 (amendment 3).
test('GAP2: a latest run that records a digest but holds no snapshot is UNKNOWN RUN_DEFINITION_CHANGED, never FAIL (missing evidence contradicts nothing)', () => {
  const v = verify(cells('runs/261210-01', ARMS, null, sri(DEFINITION)));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.equal(v.exit, 2);
  assert.deepEqual(v.codes, ['RUN_DEFINITION_CHANGED']);
});

test('GAP2: a latest run made under an older, valid definition is UNKNOWN and nothing else: it is not compared with the current pins or assertions', () => {
  const repinned = JSON.stringify(definition({ arms: bass, binaries: ['kaal-demo'], digests: { content: 'sha256:' + 'c'.repeat(64), tarball: 'sha256:' + 'd'.repeat(64) } }));
  const v = verify({ 'evals.json': repinned, ...cells('runs/261210-01', ARMS) });
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.equal(v.exit, 2);
  assert.deepEqual(v.codes, ['RUN_DEFINITION_CHANGED']);
});
