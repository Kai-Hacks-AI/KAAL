/*---
id: TC38
guid: 78862631-6563-433e-aa0c-7c4b04416eb8
verifies: [23de4d6f-43af-482f-8915-5996f3148871]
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

test('GAP1: two files and a marker are judged, and the marker is reported', () => {
  const v = verify(evalFolder({}, true));
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.equal(v.outcome, 'PASS');
  assert.equal(v.guid, GUID);
});

test('GAP1: a third definition file, or no marker, is FAIL with its own diagnostic', () => {
  const cases: [string, Record<string, string | null>][] = [
    ['EVAL_FILES', { 'definition.json': '{}' }],
    ['EVAL_FILES', { 'run-spec.json': '{}' }],
    ['EVAL_FILES', { 'RH1.md': null }],
  ];
  for (const [code, files] of cases) {
    const v = verify(evalFolder(files, true));
    assert.equal(v.exit, 1, JSON.stringify(files));
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP1: the marker needs id and guid, plain opening lines and one Evaluator chapter', () => {
  const bad: [string, string][] = [
    ['MARKER_INVALID', '---\nid: RH1\n---\n\nPlain.\n\n## Evaluator\n\nGate.\n'],
    ['MARKER_SHAPE', '---\nid: RH1\nguid: ' + GUID + '\n---\n\n## Evaluator\n\nGate.\n'],
    ['MARKER_SHAPE', '---\nid: RH1\nguid: ' + GUID + '\n---\n\nPlain.\n'],
    ['MARKER_SHAPE', marker('\n## Evaluator\n\nTwice.\n')],
    ['MARKER_SHAPE', marker('\n## Notes\n\nMore.\n')],
  ];
  for (const [code, body] of bad) {
    const v = verify(evalFolder({ 'RH1.md': body }, true));
    assert.equal(v.exit, 1, body);
    assert.ok(v.codes.includes(code), `${code} in ${v.codes} for ${body}`);
  }
});
