/*---
id: TC41
guid: 1b6f0d3c-52e7-4c19-a0b8-7e4f9d2c6a35
verifies: [d1ef6020-415b-4ed6-8354-425981abd040]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { DIGESTS, GUID, RUN, benchmarkJson, evalFolder, gradingJson, runJson } from './eval-folder.ts';

type Verdict = { exit: number | null; outcome?: string; codes: string[]; guid?: unknown };
function verify(dir: string): Verdict {
  const r = run(['verify', 'eval', dir]);
  const result = lastResult(r.stdout) as (ReturnType<typeof lastResult> & { detail?: { guid?: unknown } }) | undefined;
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code), guid: result?.detail?.guid };
}


const cell = (arm: string, file: string): string => `${RUN}/${arm}/1/${file}`;

test('GAP4: a definition without a run is UNKNOWN, never PASS', () => {
  const v = verify(evalFolder({}, false));
  assert.equal(v.exit, 2);
  assert.equal(v.outcome, 'UNKNOWN');
  assert.ok(v.codes.includes('RUN_MISSING'), String(v.codes));
});

test('GAP4: an incomplete run is UNKNOWN', () => {
  const v = verify(evalFolder({ [`${RUN}/run.json`]: runJson({ complete: false }) }, true));
  assert.equal(v.exit, 2);
  assert.ok(v.codes.includes('RUN_INCOMPLETE'), String(v.codes));
});

test('GAP4: complete:true with missing evidence is UNKNOWN (each expected arm and task, its grading and timing, the benchmark)', () => {
  const missing: [string, Record<string, string | null>][] = [
    ['RUN_CELL_MISSING', { [cell('B', 'grading.json')]: null }],
    ['RUN_CELL_MISSING', { [cell('A', 'timing.json')]: null }],
    ['RUN_CELL_MISSING', { [`${RUN}/B`]: null, [cell('B', 'grading.json')]: null, [cell('B', 'timing.json')]: null }],
    ['RUN_EVIDENCE_EMPTY', { [cell('A', 'grading.json')]: '{}' }],
    ['RUN_EVIDENCE_EMPTY', { [cell('A', 'timing.json')]: '{}' }],
    ['RUN_EVIDENCE_EMPTY', { [`${RUN}/benchmark.json`]: '{}' }],
    ['RUN_CELL_MISSING', { [`${RUN}/benchmark.json`]: null }],
    ['RUN_DIGEST_MISSING', { [`${RUN}/run.json`]: runJson({ digests: { content: DIGESTS.content } }) }],
  ];
  for (const [code, files] of missing) {
    const v = verify(evalFolder(files, true));
    assert.equal(v.exit, 2, `${code} ${JSON.stringify(Object.keys(files))} ${JSON.stringify(v)}`);
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP4: a contradiction between the run and the definition is FAIL', () => {
  const bad: [string, Record<string, string | null>][] = [
    ['RUN_DIGEST', { [`${RUN}/run.json`]: runJson({ digests: { ...DIGESTS, tarball: 'sha256:' + 'c'.repeat(64) } }) }],
    ['DIGEST_INVALID', { [`${RUN}/run.json`]: runJson({ digests: { content: 'MATCH', tarball: 'MATCH' } }) }],
    ['RUN_DEFINITION', { [`${RUN}/run.json`]: runJson({ definition: { guid: '00000000-0000-4000-8000-000000000000' } }) }],
    ['RUN_FILE_NAME', { [`${RUN}/results.json`]: '{}' }],
    ['RUN_FILE_NAME', { [`${RUN}/A/1/score.json`]: '{}' }],
    ['RUN_COUNTS', { [cell('A', 'grading.json')]: gradingJson([true, true], { summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 } }) }],
    ['RUN_COUNTS', { [cell('A', 'grading.json')]: gradingJson([true]) }],
    ['RUN_COUNTS', { [`${RUN}/benchmark.json`]: benchmarkJson(1, 1) }],
    ['RUN_GRADING', { [cell('B', 'grading.json')]: JSON.stringify({ assertion_results: [{ text: 'something else', passed: true }, { text: 'and another', passed: true }], summary: { passed: 2, failed: 0, total: 2, pass_rate: 1 } }) }],
  ];
  for (const [code, files] of bad) {
    const v = verify(evalFolder(files, true));
    assert.equal(v.exit, 1, `${code} ${JSON.stringify(v)}`);
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP4: a complete matching run with the agentskills.io file names passes', () => {
  const v = verify(evalFolder({}, true));
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.equal(v.guid, GUID);
});

test('GAP4: structurally valid adverse outcomes still pass (structure, not verdict)', () => {
  const adverse = {
    [`${RUN}/benchmark.json`]: benchmarkJson(0, 2),
    [cell('A', 'grading.json')]: gradingJson([false, false]),
    [cell('B', 'grading.json')]: gradingJson([false, false]),
  };
  const v = verify(evalFolder(adverse, true));
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.equal(v.outcome, 'PASS');
});
