/*---
id: TC41
guid: 1b6f0d3c-52e7-4c19-a0b8-7e4f9d2c6a35
verifies: [d1ef6020-415b-4ed6-8354-425981abd040]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { GUID, definition, evalFolder, marker, runJson, withKaal } from './eval-folder.ts';

type Verdict = { exit: number | null; outcome?: string; codes: string[]; guid?: unknown };
function verify(dir: string): Verdict {
  const r = run(['verify', 'eval', dir]);
  const result = lastResult(r.stdout) as (ReturnType<typeof lastResult> & { detail?: { guid?: unknown } }) | undefined;
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code), guid: result?.detail?.guid };
}

const runDir = 'runs/261208-01';

test('GAP4: a definition without a run is UNKNOWN, never PASS', () => {
  const v = verify(evalFolder({}, false));
  assert.equal(v.exit, 2);
  assert.equal(v.outcome, 'UNKNOWN');
  assert.ok(v.codes.includes('RUN_MISSING'), String(v.codes));
});

test('GAP4: an incomplete run is UNKNOWN', () => {
  const v = verify(evalFolder({ [`${runDir}/run.json`]: runJson({ complete: false }) }, true));
  assert.equal(v.exit, 2);
  assert.ok(v.codes.includes('RUN_INCOMPLETE'), String(v.codes));
});

test('GAP4: a run that does not match the definition is FAIL', () => {
  const bad: [string, Record<string, string | null>][] = [
    ['RUN_DIGEST', { [`${runDir}/run.json`]: runJson({ digests: { content: 'MATCH', tarball: 'MISMATCH' } }) }],
    ['RUN_DEFINITION', { [`${runDir}/run.json`]: runJson({ definition: { guid: '00000000-0000-4000-8000-000000000000' } }) }],
    ['RUN_FILE_NAME', { [`${runDir}/results.json`]: '{}' }],
    ['RUN_FILE_NAME', { [`${runDir}/A/1/score.json`]: '{}' }],
  ];
  for (const [code, files] of bad) {
    const v = verify(evalFolder(files, true));
    assert.equal(v.exit, 1, code);
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP4: a complete matching run with the agentskills.io file names passes', () => {
  const v = verify(evalFolder({}, true));
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.equal(v.guid, GUID);
});

test('GAP4: adverse evaluation findings do not fail verification (structure, not verdict)', () => {
  const adverse = {
    [`${runDir}/benchmark.json`]: JSON.stringify({ A: { passed: 0, failed: 7 }, B: { passed: 0, failed: 7 } }),
    [`${runDir}/A/1/grading.json`]: JSON.stringify({ assertion_results: [{ text: 'x', passed: false, evidence: 'the agent did not do it' }] }),
  };
  const v = verify(evalFolder(adverse, true));
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.equal(v.outcome, 'PASS');
});
