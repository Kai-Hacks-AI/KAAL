/*---
id: TC74
guid: 73d2f46c-c5b5-4313-baea-b3982a76a65c
verifies: [d4552694-ef76-4981-b847-a30e6e764a66]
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

const cells = (withWork: boolean) => Object.fromEntries(ARMS.map((a) => a.id).flatMap((arm) => [1, 2, 3].flatMap((k) => [
  [`${RUN}/${arm}/1/${k}/grading.json`, gradingJson()], [`${RUN}/${arm}/1/${k}/timing.json`, timingJson()],
  ...(withWork ? [[`${RUN}/${arm}/1/${k}/work/SKILL.md`, '---\nname: demo\ndescription: A demo.\n---\n# Demo\n']] : []),
])));
const run3 = (withWork: boolean) => evalFolder({ ...authoring(), [`${RUN}/run.json`]: runJson(), [`${RUN}/benchmark.json`]: benchmarkJson(6, 0), ...cells(withWork) });

test('GAP3: a run of an authoring task whose cells keep no work is UNKNOWN RUN_WORK_MISSING', () => {
  const v = verify(run3(false));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
  assert.ok(v.codes.includes('RUN_WORK_MISSING'), `${v.codes}`);
});

test('GAP3: a run that keeps the work of every cell and repeat raises no work diagnostic', () => {
  const v = verify(run3(true));
  assert.ok(!v.codes.includes('RUN_WORK_MISSING'), `${v.codes}`);
});

test('GAP3: a run that keeps a binary as work is FAIL (no binary goes in git)', () => {
  const folder = evalFolder({ ...authoring(), [`${RUN}/run.json`]: runJson(), [`${RUN}/benchmark.json`]: benchmarkJson(6, 0), ...cells(true), [`${RUN}/script/1/1/work/dist.tgz`]: 'x' });
  const v = verify(folder);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('BINARY_IN_DEFINITION'), `${v.codes}`);
});
