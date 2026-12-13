/*---
id: TC89
guid: 2bcb240e-4d0e-4d3a-a02a-fede75b5fc08
verifies: [cbbede42-58a8-41b2-96af-a95e38d999bb]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { definition, evalFolder, withKaal } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const verify = (directory: string) => {
  const r = run(['verify', 'eval', directory, '--definition']);
  const result = lastResult(r.stdout);
  return { exit: r.status, codes: [...new Set((result?.diagnostics ?? []).map((d) => d.code))] };
};
const QUALITY = [
  { id: 'correctness', text: 'The artifact does what it claims on hidden cases.', scale: 2, anchors: { 0: 'fails them', 1: 'passes some', 2: 'passes all' } },
  { id: 'usability', text: 'A fresh agent that reads only the artifact does the job.', scale: 2, anchors: { 0: 'cannot', 1: 'with guessing', 2: 'at once' } },
];
const base = definition();
const authoring = (kaal: Record<string, unknown>) =>
  withKaal({ tasks: { 1: { ...(base.kaal as any).tasks[1], kind: 'authoring', quality: QUALITY } }, ...kaal });

test('GAP2: a definition that declares itself targeted may run each cell once', () => {
  const v = verify(evalFolder(authoring({ repeats: 1, targeted: { against: 'RH2', reason: 'only package.json differs from the earlier artifact' } }), false));
  assert.ok(!v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
  assert.equal(v.exit, 0, JSON.stringify(v));
});

test('GAP2: without the declaration one repeat stays FAIL REPEATS_TOO_FEW', () => {
  const v = verify(evalFolder(authoring({ repeats: 1 }), false));
  assert.equal(v.exit, 1);
  assert.ok(v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
});

test('GAP2: a targeted declaration with no rehearsal named or no reason is FAIL TARGETED_INVALID', () => {
  for (const targeted of [{ against: '', reason: 'why' }, { against: 'RH2', reason: '' }, { against: 'RH2' }]) {
    const v = verify(evalFolder(authoring({ repeats: 1, targeted }), false));
    assert.equal(v.exit, 1, JSON.stringify({ targeted, ...v }));
    assert.ok(v.codes.includes('TARGETED_INVALID'), `${JSON.stringify(targeted)}: ${v.codes}`);
  }
});
