/*---
id: TC43
guid: aa8bf6b6-d500-4831-ac36-9de7f1c02a96
verifies: [455f592b-1263-4332-a07f-b91b5ec8a087]
---*/
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { run, lastResult } from './fixtures/command.ts';
import { ARMS, DIGESTS, GUID, INTENT, PROMPT, RUN, benchmarkJson, complete, definition, evalFolder, gradingJson, marker, runJson, withKaal } from './fixtures/eval-folder.ts';

// PASS is structural conformity (shape, evidence and its consistency), never an endorsement of the evaluator's judgement.
type Verdict = { exit: number | null; outcome?: string; codes: string[]; guid?: unknown };
function verify(dir: string): Verdict {
  const r = run(['verify', 'eval', dir]);
  const result = lastResult(r.stdout) as (ReturnType<typeof lastResult> & { detail?: { guid?: unknown } }) | undefined;
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code), guid: result?.detail?.guid };
}


describe('REQ10 GAP1', () => {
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
});

describe('REQ10 GAP2', () => {
const tasks = (task: Record<string, unknown>) => withKaal({ tasks: { 1: task } });
const ask = (assertion: number, quote: string) => ({ assertion, quote });
const pilot = { reference: 'pilot/1/run.mjs', freshCopy: true, passed: 2, of: 2 };

test('GAP2: an assertion no prompt text asks for is FAIL (F1)', () => {
  const v = verify(evalFolder(tasks({ asks: [ask(0, 'prints PASS 3/3'), ask(1, 'uses the node:fs module')], pilot }), true));
  assert.equal(v.exit, 1);
  assert.ok(v.codes.includes('ASSERTION_UNASKED'), String(v.codes));
});

test('GAP2: an assertion with no ask at all is FAIL', () => {
  const v = verify(evalFolder(tasks({ asks: [ask(0, 'prints PASS 3/3')], pilot }), true));
  assert.equal(v.exit, 1);
  assert.ok(v.codes.includes('ASSERTION_UNASKED'), String(v.codes));
});

test('GAP2: a task without a pilot, with a missing reference, or not all passed, or not in a fresh copy is FAIL (F2, F3)', () => {
  const asks = [ask(0, 'prints PASS 3/3'), ask(1, 'Create your own fixtures')];
  const bad: [string, Record<string, unknown>][] = [
    ['PILOT_MISSING', { asks }],
    ['PILOT_MISSING', { asks, pilot: { ...pilot, reference: 'pilot/1/nope.mjs' } }],
    ['PILOT_INCOMPLETE', { asks, pilot: { ...pilot, passed: 1 } }],
    ['PILOT_INCOMPLETE', { asks, pilot: { ...pilot, of: 3, passed: 3 } }],
    ['PILOT_INCOMPLETE', { asks, pilot: { ...pilot, freshCopy: false } }],
  ];
  for (const [code, task] of bad) {
    const v = verify(evalFolder(tasks(task), true));
    assert.equal(v.exit, 1, JSON.stringify(task));
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP2: a piloted task with every assertion asked for passes', () => {
  assert.equal(verify(evalFolder({}, true)).exit, 0);
  assert.ok(definition());
});
});

describe('REQ10 GAP3', () => {
test('GAP3: the run setup lives in evals.json: digests, arms and expected UNKNOWN rows', () => {
  const missing: [string, Record<string, unknown>][] = [
    ['SETUP_MISSING', { digests: undefined }],
    ['SETUP_MISSING', { digests: {} }],
    ['ARMS_BASS', { arms: undefined }],
    ['SETUP_MISSING', { binaries: undefined }],
    ['SETUP_MISSING', { expectedUnknown: undefined }],
  ];
  for (const [code, patch] of missing) {
    const v = verify(evalFolder(withKaal(patch), true));
    assert.equal(v.exit, 1, JSON.stringify(patch));
    assert.ok(v.codes.includes(code), `${code} in ${v.codes}`);
  }
});

test('GAP3: the arms are BASS: bare, agents, skill, script in this order, each saying what it gives and could show', () => {
  const bad: unknown[][] = [
    [{ id: 'A', couldShow: 'x', gives: 'y' }, { id: 'B', couldShow: 'x', gives: 'y' }],
    ARMS.slice(1),
    [...ARMS].reverse(),
    ARMS.map(({ id, couldShow }) => ({ id, couldShow })),
    ARMS.map(({ id, gives }) => ({ id, gives })),
  ];
  for (const arms of bad) {
    const v = verify(evalFolder(withKaal({ arms }), true));
    assert.equal(v.exit, 1, JSON.stringify(arms));
    assert.ok(v.codes.includes('ARMS_BASS'), String(v.codes));
  }
});

test('GAP3: the definition is model-agnostic and holds no binary', () => {
  const named = verify(evalFolder(withKaal({ model: 'some-model' }), true));
  assert.equal(named.exit, 1);
  assert.ok(named.codes.includes('NOT_AGNOSTIC'), String(named.codes));
  const bin = verify(evalFolder({ 'pilot/1/tool.tgz': 'x' }, true));
  assert.equal(bin.exit, 1);
  assert.ok(bin.codes.includes('BINARY_IN_DEFINITION'), String(bin.codes));
});
});

describe('REQ10 GAP4', () => {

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
    ['RUN_CELL_MISSING', { [cell('script', 'grading.json')]: null }],
    ['RUN_CELL_MISSING', { [cell('bare', 'timing.json')]: null }],
    ['RUN_CELL_MISSING', { [`${RUN}/script`]: null, [cell('script', 'grading.json')]: null, [cell('script', 'timing.json')]: null }],
    ['RUN_EVIDENCE_EMPTY', { [cell('bare', 'grading.json')]: '{}' }],
    ['RUN_EVIDENCE_EMPTY', { [cell('bare', 'timing.json')]: '{}' }],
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
    ['RUN_FILE_NAME', { [`${RUN}/bare/1/score.json`]: '{}' }],
    ['RUN_COUNTS', { [cell('bare', 'grading.json')]: gradingJson([true, true], { summary: { passed: 1, failed: 1, total: 2, pass_rate: 0.5 } }) }],
    ['RUN_COUNTS', { [cell('bare', 'grading.json')]: gradingJson([true]) }],
    ['RUN_COUNTS', { [`${RUN}/benchmark.json`]: benchmarkJson(1, 1) }],
    ['RUN_GRADING', { [cell('script', 'grading.json')]: JSON.stringify({ assertion_results: [{ text: 'something else', passed: true }, { text: 'and another', passed: true }], summary: { passed: 2, failed: 0, total: 2, pass_rate: 1 } }) }],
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
    [cell('bare', 'grading.json')]: gradingJson([false, false]),
    ...Object.fromEntries(['agents', 'skill', 'script'].map((arm) => [cell(arm, 'grading.json'), gradingJson([false, false])])),
  };
  const v = verify(evalFolder(adverse, true));
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.equal(v.outcome, 'PASS');
});
});

const askedBoth = [{ assertion: 0, quote: 'prints PASS 3/3' }, { assertion: 1, quote: 'Create your own fixtures' }];
const SHA512 = `sha512-${'A'.repeat(86)}==`;

describe('REQ10 ids and digests', () => {
  test('two tasks that share an id are a FAIL, not one cell counted twice', () => {
    const def = definition();
    (def.evals as any[]).push({ id: 1, prompt: PROMPT + ' Also print the version.', expected_output: 'x', files: [], assertions: ['The script prints PASS and the counts.', 'The script creates its own fixtures.'] });
    (def.kaal as any).tasks = { 1: { intent: [INTENT], asks: askedBoth, pilot: { reference: 'pilot/1/run.mjs', freshCopy: true, passed: 2, of: 2 } } };
    const v = verify(evalFolder({ 'evals.json': JSON.stringify(def), ...complete(), [`${RUN}/benchmark.json`]: benchmarkJson(4, 0) }, false));
    assert.equal(v.outcome, 'FAIL', JSON.stringify(v));
    assert.ok(v.codes.includes('ID_DUPLICATE'), String(v.codes));
  });

  test('an empty or missing task id, and an empty or repeated arm id, are a FAIL', () => {
    for (const id of ['', '  ', undefined]) {
      const def = definition({});
      (def.evals as any[])[0].id = id;
      assert.ok(verify(evalFolder({ 'evals.json': JSON.stringify(def) })).codes.includes('ID_INVALID'), String(id));
    }
    const blank = verify(evalFolder(withKaal({ arms: [{ id: '', couldShow: 'the README alone' }, ...ARMS.slice(1)] })));
    assert.ok(blank.codes.includes('ID_INVALID'), String(blank.codes));
    const dup = verify(evalFolder(withKaal({ arms: [ARMS[0], ARMS[0], ...ARMS.slice(2)] })));
    assert.ok(dup.codes.includes('ID_DUPLICATE'), String(dup.codes));
  });

  test('a placeholder digest is a FAIL even when the pinned and observed values agree, and is reported as malformed', () => {
    for (const word of ['MATCH', 'match', 'TBD', 'sha256:aaa', '']) {
      const files = { ...withKaal({ digests: { content: word, tarball: word } }), ...complete(), [`${RUN}/run.json`]: runJson({ digests: { content: word, tarball: word } }) };
      const v = verify(evalFolder(files, false));
      assert.equal(v.outcome, 'FAIL', JSON.stringify(word));
      assert.ok(v.codes.includes('DIGEST_INVALID'), `${JSON.stringify(word)}: ${v.codes}`);
      assert.ok(!v.codes.includes('RUN_DIGEST'), 'malformed, not a mismatch');
    }
  });

  test('an SRI digest of the right character length but the wrong decoded length, or a non-canonical encoding, is malformed', () => {
    const wrong = [`sha512-${'A'.repeat(88)}`, `sha256-${'A'.repeat(43)}B=`, `sha512-${'A'.repeat(85)}B==`, `sha256-${'A'.repeat(42)}==`, `sha384-${'A'.repeat(65)}`];
    for (const word of wrong) {
      const files = { ...withKaal({ digests: { content: word, tarball: word } }), ...complete(), [`${RUN}/run.json`]: runJson({ digests: { content: word, tarball: word } }) };
      const v = verify(evalFolder(files, false));
      assert.equal(v.outcome, 'FAIL', word);
      assert.ok(v.codes.includes('DIGEST_INVALID'), `${word}: ${v.codes}`);
    }
  });

  test('real digests that agree pass, and real digests that differ are a mismatch', () => {
    const digests = { content: SHA512, tarball: `sha256:${'a'.repeat(64)}` };
    const same = verify(evalFolder({ ...withKaal({ digests }), ...complete(), [`${RUN}/run.json`]: runJson({ digests }) }, false));
    assert.equal(same.outcome, 'PASS', JSON.stringify(same));
    const other = verify(evalFolder({ ...withKaal({ digests }), ...complete(), [`${RUN}/run.json`]: runJson({ digests: { ...digests, tarball: `sha256:${'b'.repeat(64)}` } }) }, false));
    assert.ok(other.codes.includes('RUN_DIGEST'), String(other.codes));
  });
});
