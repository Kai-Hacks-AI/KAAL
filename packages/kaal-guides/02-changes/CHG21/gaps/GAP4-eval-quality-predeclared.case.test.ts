/*---
id: TC73
guid: ed48b9fc-b4b2-4d95-a782-ed5603cfd535
verifies: [6a453db3-3c23-4e8c-8600-d27a7858524f]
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

test('GAP4: an authoring task that declares no quality criteria is FAIL QUALITY_UNDECLARED', () => {
  for (const quality of [undefined, []]) {
    const v = verify(evalFolder(authoring({}, { quality }), false), '--definition');
    assert.equal(v.exit, 1, JSON.stringify({ quality, ...v }));
    assert.ok(v.codes.includes('QUALITY_UNDECLARED'), `${v.codes}`);
  }
});

test('GAP4: a criterion needs an id, a text, a scale and anchors that say what the scores look like', () => {
  for (const bad of [{ ...QUALITY[0], id: '' }, { ...QUALITY[0], text: '' }, { ...QUALITY[0], scale: 0 }, { ...QUALITY[0], anchors: {} }]) {
    const v = verify(evalFolder(authoring({}, { quality: [bad, QUALITY[1]] }), false), '--definition');
    assert.equal(v.exit, 1, JSON.stringify({ bad, ...v }));
    assert.ok(v.codes.includes('QUALITY_UNDECLARED'), `${v.codes}`);
  }
});

test('GAP4: a task that is not authoring is not asked for criteria, and declared criteria raise no diagnostic', () => {
  const plain = verify(evalFolder(withKaal({}), false), '--definition');
  assert.ok(!plain.codes.includes('QUALITY_UNDECLARED'), `${plain.codes}`);
  const declared = verify(evalFolder(authoring(), false), '--definition');
  assert.ok(!declared.codes.includes('QUALITY_UNDECLARED'), `${declared.codes}`);
});
