/*---
id: TC95
guid: bbfc9f14-7acb-4f8f-90cb-10424607ab11
verifies: [7cea892f-f971-4a91-a7cb-7a33e8177590]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { lastResult, run } from './fixtures/command.ts';
import { ARMS, ASSERTIONS, DIGESTS, GUID, INTENT, PROMPT, RUN, definition, evalFolder, gradingJson, sri, timingJson } from './fixtures/eval-folder.ts';

// INT3 of the package: "we cannot assume that providing guidance improves agent performance". A citation does not cover it; a declared contrast and a recorded measurement do.
const INT3 = '76102947-605a-4d00-bbbe-e9c22efda4b0';
type Diagnostic = { code: string; message: string };
const verify = (directory: string, ...flags: string[]) => {
  const r = run(['verify', 'eval', directory, ...flags]);
  const result = lastResult(r.stdout);
  const diagnostics: Diagnostic[] = result?.diagnostics ?? [];
  return { exit: r.status, outcome: result?.outcome, diagnostics, codes: [...new Set(diagnostics.map((d) => d.code))] };
};
const CONTRAST = {
  arms: ['bare', 'skill'],
  question: 'Does the guidance of the skill improve the outcome of this task over the bare agent?',
  measure: 'The number of this task\'s assertions that the scorer passes on what the agent leaves behind, the same for every arm.',
  adds: 'The skill carries method and checks for the task; every fact the task needs is in the prompt and the shared files of every arm.',
  sameInformation: true,
  bareAssertions: [0],
};
// Task 1 cites INT1 (default intent). Task 2 cites INT3 and carries the contrast under test.
const definitionWith = (contrast: unknown, patch: Record<string, unknown> = {}, cites: string[] = [INT3]) => {
  const built = definition({ ...patch });
  const kaal = built.kaal as any;
  built.evals = [...(built.evals as unknown[]), { id: 2, prompt: PROMPT, expected_output: 'A run.mjs that passes.', files: [], assertions: ASSERTIONS }];
  kaal.tasks[1].intent = [INTENT];
  kaal.tasks[2] = { ...kaal.tasks[1], intent: cites, ...(contrast === undefined ? {} : { contrast }), pilot: { reference: 'pilot/2/run.mjs', freshCopy: true, passed: 2, of: 2 } };
  return built;
};
const intents = (folder: string) => {
  const path = join(dirname(folder), '10-intent', 'intent.md');
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, [[ 'INT1', INTENT ], [ 'INT3', INT3 ]].map(([id, guid]) => `---\nid: ${id}\nguid: ${guid}\n---\n\nText.\n`).join('\n'));
};
// A run holds a cell for every arm and task; `passed` says which arms pass the assertions of each task.
const folderOf = (built: Record<string, unknown>, withRun: boolean, passing: (arm: string, task: number) => boolean[] = () => [true, true], skip: string[] = []) => {
  const text = JSON.stringify(built);
  const files: Record<string, string | null> = { 'evals.json': text, 'pilot/2/run.mjs': '// reference\n' };
  if (withRun) {
    const totals = Object.fromEntries(ARMS.map((arm) => [arm.id, { passed: 0, failed: 0, total: 0 }]));
    for (const arm of ARMS.map((a) => a.id)) {
      for (const task of [1, 2]) {
        const results = passing(arm, task);
        const passed = results.filter(Boolean).length;
        totals[arm].passed += passed; totals[arm].failed += results.length - passed; totals[arm].total += results.length;
        if (skip.includes(`${arm}/${task}`)) continue;
        files[`${RUN}/${arm}/${task}/grading.json`] = gradingJson(results);
        files[`${RUN}/${arm}/${task}/timing.json`] = timingJson();
      }
    }
    files[`${RUN}/evals.json`] = text;
    files[`${RUN}/run.json`] = JSON.stringify({ complete: true, definition: { guid: GUID, digest: sri(text) }, digests: DIGESTS });
    files[`${RUN}/benchmark.json`] = JSON.stringify({ arms: totals });
  }
  const folder = evalFolder(files, false);
  intents(folder);
  return folder;
};

test('a task that cites INT3 with no contrast is UNKNOWN INTENT_UNEVIDENCED and does not cover the intent', () => {
  const v = verify(folderOf(definitionWith(undefined), false), '--definition');
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.ok(v.codes.includes('INTENT_UNEVIDENCED'), `${v.codes}`);
  assert.ok(v.codes.includes('INTENT_UNCOVERED'), `a citation alone is no coverage: ${v.codes}`);
});

test('a contrast declared on the task, with a run holding the per-arm measurement, covers INT3', () => {
  const v = verify(folderOf(definitionWith(CONTRAST), true));
  assert.ok(!v.codes.includes('INTENT_UNEVIDENCED') && !v.codes.includes('INTENT_UNCOVERED'), `${JSON.stringify(v.diagnostics)}`);
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('a contrast with a run that does not record the measurement of a contrasted arm for that task is UNKNOWN', () => {
  const v = verify(folderOf(definitionWith(CONTRAST), true, () => [true, true], ['skill/2']));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.ok(v.codes.includes('INTENT_UNEVIDENCED'), `${v.codes}`);
});

test('a gain, no gain and a loss are all valid findings: the contrast is covered and nothing fails', () => {
  const outcomes: Record<string, (arm: string, task: number) => boolean[]> = {
    gain: (arm, task) => (task === 2 && arm === 'bare' ? [true, false] : [true, true]),
    'no gain': () => [true, true],
    loss: (arm, task) => (task === 2 && arm !== 'bare' ? [false, false] : [true, true]),
  };
  for (const [what, passing] of Object.entries(outcomes)) {
    const v = verify(folderOf(definitionWith(CONTRAST), true, passing));
    assert.ok(!v.codes.includes('INTENT_UNEVIDENCED') && !v.codes.includes('INTENT_UNCOVERED'), `${what}: ${JSON.stringify(v.diagnostics)}`);
    assert.equal(v.outcome, 'PASS', `${what}: ${JSON.stringify(v)}`);
  }
});

test('a contrast that is not fair is FAIL CONTRAST_INVALID, each field alone', () => {
  const bad: Record<string, unknown> = {
    'not an object': 'a contrast',
    'no bare arm': { ...CONTRAST, arms: ['agents', 'skill'] },
    'only bare': { ...CONTRAST, arms: ['bare'] },
    'an unknown arm': { ...CONTRAST, arms: ['bare', 'wizard'] },
    'no question': { ...CONTRAST, question: ' ' },
    'no measure': { ...CONTRAST, measure: undefined },
    'no statement of what the guidance adds': { ...CONTRAST, adds: undefined },
    'information not said to be the same': { ...CONTRAST, sameInformation: false },
    'no assertion that bare can pass': { ...CONTRAST, bareAssertions: [] },
    'an assertion that does not exist': { ...CONTRAST, bareAssertions: [7] },
  };
  for (const [what, contrast] of Object.entries(bad)) {
    const v = verify(folderOf(definitionWith(contrast), false), '--definition');
    assert.ok(v.codes.includes('CONTRAST_INVALID'), `${what}: ${v.codes}`);
    assert.equal(v.exit, 1, what);
  }
});

test('a declared contrast with no run, or with a run made under another definition, leaves INT3 UNKNOWN: a declaration is not a measurement', () => {
  const none = verify(folderOf(definitionWith(CONTRAST), false));
  assert.equal(none.outcome, 'UNKNOWN', JSON.stringify(none));
  assert.ok(none.codes.includes('RUN_MISSING') && none.codes.includes('INTENT_UNEVIDENCED'), `${none.codes}`);
  // A run whose snapshot is not the current definition (the contrast was added after it) measured nothing of this contrast.
  const folder = folderOf(definitionWith(CONTRAST), true);
  writeFileSync(join(folder, 'evals.json'), JSON.stringify(definitionWith({ ...CONTRAST, question: 'A question asked after the run was made.' })));
  const stale = verify(folder);
  assert.equal(stale.outcome, 'UNKNOWN', JSON.stringify(stale));
  assert.ok(stale.codes.includes('INTENT_UNEVIDENCED'), `${stale.codes}`);
});
