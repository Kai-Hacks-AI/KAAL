/*---
id: TC72
guid: cf3c4f0f-d884-4675-8de5-c819f76a9668
verifies: [ffb89e96-abaa-47c9-9945-9518cfc8e9ac]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { RUN, ARMS, ASSERTIONS, DIGESTS, benchmarkJson, definition, evalFolder, gradingJson, runJson, timingJson, withKaal } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const verify = (directory: string, ...flags: string[]) => {
  const r = run(['verify', 'eval', directory, ...flags]);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, diagnostics: result?.diagnostics ?? [], codes: [...new Set((result?.diagnostics ?? []).map((d) => d.code))] };
};
// An authoring task: it declares, before any run, the criteria its artifact is judged by, each with a scale and what its scores look like.
const QUALITY = [
  { id: 'correctness', text: 'The artifact does what it claims on hidden cases.', scale: 2, anchors: { 0: 'fails them', 1: 'passes some', 2: 'passes all' } },
  { id: 'usability', text: 'A fresh agent that reads only the artifact does the job.', scale: 2, anchors: { 0: 'cannot', 1: 'with guessing', 2: 'at once' } },
];
const base = definition();
const task = (patch: Record<string, unknown> = {}) => ({ ...(base.kaal as any).tasks[1], kind: 'authoring', quality: QUALITY, ...patch });
const authoring = (kaal: Record<string, unknown> = {}, taskPatch: Record<string, unknown> = {}) => withKaal({ repeats: 3, tasks: { 1: task(taskPatch) }, ...kaal });

test('GAP3: an authoring eval that runs each cell once is FAIL REPEATS_TOO_FEW', () => {
  for (const repeats of [undefined, 1, 2]) {
    const v = verify(evalFolder(authoring({ repeats }), false), '--definition');
    assert.equal(v.exit, 1, JSON.stringify({ repeats, ...v }));
    assert.ok(v.codes.includes('REPEATS_TOO_FEW'), `${repeats}: ${v.codes}`);
  }
});

test('GAP3: an authoring eval that declares three repeats raises no repeats diagnostic', () => {
  const v = verify(evalFolder(authoring(), false), '--definition');
  assert.ok(!v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
  assert.equal(v.exit, 0, JSON.stringify(v));
});

test('GAP3: a run that lacks a declared repeat of a cell is UNKNOWN and says which repeat', () => {
  const cell = (arm: string, k: number) => [[`${RUN}/${arm}/1/${k}/grading.json`, gradingJson()], [`${RUN}/${arm}/1/${k}/timing.json`, timingJson()]];
  const files = Object.fromEntries(ARMS.map((a) => a.id).flatMap((arm) => [1, 2].flatMap((k) => cell(arm, k))));
  const folder = evalFolder({ ...authoring(), [`${RUN}/run.json`]: runJson(), [`${RUN}/benchmark.json`]: benchmarkJson(4, 0), ...files });
  const v = verify(folder);
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.ok(v.diagnostics.some((d) => d.code === 'RUN_CELL_MISSING' && d.message.includes('runs/261208-01/script/1/3')), JSON.stringify(v.diagnostics));
});
