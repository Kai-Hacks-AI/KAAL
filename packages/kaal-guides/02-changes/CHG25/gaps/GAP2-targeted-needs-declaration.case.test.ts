/*---
id: TC89
guid: 2bcb240e-4d0e-4d3a-a02a-fede75b5fc08
verifies: [cbbede42-58a8-41b2-96af-a95e38d999bb]
---*/
import assert from 'node:assert/strict';
import { cpSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { ARMS, DIGESTS, RUN, definition, evalFolder, gradingJson, runJson, timingJson, withKaal } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const verify = (directory: string, ...flags: string[]) => {
  const r = run(['verify', 'eval', directory, '--definition', ...flags]);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, codes: [...new Set((result?.diagnostics ?? []).map((d) => d.code))] };
};
const QUALITY = [
  { id: 'correctness', text: 'The artifact does what it claims on hidden cases.', scale: 2, anchors: { 0: 'fails them', 1: 'passes some', 2: 'passes all' } },
  { id: 'usability', text: 'A fresh agent that reads only the artifact does the job.', scale: 2, anchors: { 0: 'cannot', 1: 'with guessing', 2: 'at once' } },
];
const base = definition();
const authoring = (kaal: Record<string, unknown>) =>
  withKaal({ tasks: { 1: { ...(base.kaal as any).tasks[1], kind: 'authoring', quality: QUALITY } }, ...kaal });
// The earlier evaluation the targeted one narrows: a sibling rehearsal with its own definition (pinning DIGESTS) and a run.
const earlier = (folder: string, name = 'RH0', digests: unknown = DIGESTS, withRunRecord = true) => {
  // A conforming rehearsal beside the targeted one: the same fixture, with its own definition and, unless said otherwise, a run.
  const dir = join(dirname(folder), name);
  cpSync(evalFolder({ 'evals.json': JSON.stringify(definition({ digests })) }, withRunRecord), dir, { recursive: true });
};
const GOOD = { against: 'RH0', reason: 'only package.json differs', basis: { from: DIGESTS, changed: ['package.json'] }, approval: { by: 'Owner', ref: 'scope approved before execution' } };
const targeted = (patch: Record<string, unknown> = {}, remove: string[] = []) => {
  const t: Record<string, unknown> = { ...GOOD, ...patch };
  for (const key of remove) delete t[key];
  return authoring({ repeats: 1, targeted: t });
};
const check = (patch: Record<string, unknown> = {}, remove: string[] = [], sibling: Parameters<typeof earlier> | null = []) => {
  const folder = evalFolder(targeted(patch, remove), false);
  if (sibling) earlier(folder, ...sibling);
  return verify(folder);
};

test('GAP2: a targeted definition with an identifiable earlier evaluation, evidence and approval may run each cell once, and says it is not a full evaluation', () => {
  const v = check();
  assert.ok(!v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
  assert.equal(v.exit, 0, JSON.stringify(v));
  assert.ok(v.codes.includes('TARGETED_NOT_FULL'), `the result says a targeted result is not equivalent to a full evaluation: ${v.codes}`);
});

test('GAP2: without the declaration one repeat stays FAIL REPEATS_TOO_FEW', () => {
  const v = verify(evalFolder(authoring({ repeats: 1 }), false));
  assert.equal(v.exit, 1);
  assert.ok(v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
});

test('GAP2: two non-empty strings are not enough: an earlier evaluation that does not exist, has no run, or is itself targeted is FAIL', () => {
  assert.ok(check({}, [], null).codes.includes('TARGETED_AGAINST_UNKNOWN'), 'no such rehearsal');
  assert.ok(check({}, [], ['RH0', DIGESTS, false]).codes.includes('TARGETED_AGAINST_UNKNOWN'), 'a rehearsal that was never run');
  const narrowed = evalFolder(targeted(), false);
  earlier(narrowed);
  writeFileSync(join(dirname(narrowed), 'RH0', 'evals.json'), JSON.stringify(definition({ digests: DIGESTS, repeats: 1, targeted: GOOD })));
  assert.ok(verify(narrowed).codes.includes('TARGETED_AGAINST_UNKNOWN'), 'a targeted evaluation cannot be the earlier one: narrowing does not chain');
  assert.ok(check({ against: '../RH0' }).codes.includes('TARGETED_AGAINST_UNKNOWN'), 'a name that leaves the rehearsals folder');
});

test('GAP2: the earlier evaluation must itself satisfy the full evaluation standard, not merely exist with a run record', () => {
  const folder = evalFolder(targeted(), false);
  earlier(folder);
  const own = definition({ digests: DIGESTS, tasks: { 1: { ...(base.kaal as any).tasks[1], kind: 'authoring', quality: QUALITY } }, repeats: 1 });
  writeFileSync(join(dirname(folder), 'RH0', 'evals.json'), JSON.stringify(own));
  assert.ok(verify(folder).codes.includes('TARGETED_AGAINST_INVALID'), 'RH0 would itself be FAIL REPEATS_TOO_FEW');
});

test('GAP2: an earlier evaluation that is UNKNOWN to the definition gate does not qualify either', () => {
  const folder = evalFolder(targeted(), false);
  earlier(folder);
  assert.ok(!verify(folder).codes.includes('TARGETED_AGAINST_INVALID'), 'a conforming earlier evaluation qualifies');
  // An intent of the package that no task of the earlier definition exercises leaves it UNKNOWN (INTENT_UNCOVERED), not FAIL.
  writeFileSync(join(dirname(folder), '10-intent', 'more.md'), `---\nid: INT2\nguid: 6a1f0c2e-7b3d-4e5f-9a8b-1c2d3e4f5a6b\n---\n\nThe package also exists for another reason.\n`);
  assert.ok(verify(folder).codes.includes('TARGETED_AGAINST_INVALID'), 'UNKNOWN is not PASS');
});

test('GAP2: an earlier evaluation whose accepted run is kept elsewhere is identified by a reference, and without one it is still unknown', () => {
  const withRef = { basis: { from: DIGESTS, changed: ['package.json'], run: { ref: 'pull request, run id and acceptance' } } };
  assert.ok(!check(withRef, [], ['RH0', DIGESTS, false]).codes.includes('TARGETED_AGAINST_UNKNOWN'), 'a reference is enough where the run is kept elsewhere');
  assert.ok(check({}, [], ['RH0', DIGESTS, false]).codes.includes('TARGETED_AGAINST_UNKNOWN'), 'neither a run nor a reference');
});

test('GAP2: the basis must be the artifact the earlier evaluation pinned, and name what changed', () => {
  const other = { content: 'sha256:' + 'c'.repeat(64), tarball: 'sha256:' + 'd'.repeat(64) };
  assert.ok(check({ basis: { from: other, changed: ['package.json'] } }).codes.includes('TARGETED_BASIS_MISMATCH'), 'from is not what RH0 pinned');
  assert.ok(check({ basis: { from: DIGESTS, changed: [] } }).codes.includes('TARGETED_BASIS_MISSING'), 'nothing changed is not a basis');
  assert.ok(check({}, ['basis']).codes.includes('TARGETED_BASIS_MISSING'), 'no basis');
});

test('GAP2: a change to a file an agent reads or runs is not a targeted scope', () => {
  for (const changed of [['AGENTS.md'], ['package.json', 'skills/kaal-guides/SKILL.md'], ['scripts/kaal-guides.js']]) {
    const v = check({ basis: { from: DIGESTS, changed } });
    assert.equal(v.exit, 1, JSON.stringify({ changed, ...v }));
    assert.ok(v.codes.includes('TARGETED_AGENT_FACING_CHANGE'), `${changed}: ${v.codes}`);
  }
});

test('GAP2: the scope is approved before execution: no approval, no reason or an empty rehearsal name is FAIL', () => {
  assert.ok(check({}, ['approval']).codes.includes('TARGETED_APPROVAL_MISSING'), 'no approval');
  assert.ok(check({ approval: { by: '', ref: 'x' } }).codes.includes('TARGETED_APPROVAL_MISSING'), 'no approver');
  assert.ok(check({ approval: { by: 'Owner', ref: '' } }).codes.includes('TARGETED_APPROVAL_MISSING'), 'no reference');
  assert.ok(check({ reason: '' }).codes.includes('TARGETED_INVALID'), 'no reason');
  assert.ok(check({ against: '' }).codes.includes('TARGETED_INVALID'), 'no rehearsal named');
});

test('GAP2: a run under a targeted definition records that it is not equivalent to a full evaluation', () => {
  const cells = Object.fromEntries(ARMS.map((a) => a.id).flatMap((arm) => [[`${RUN}/${arm}/1/1/grading.json`, gradingJson()], [`${RUN}/${arm}/1/1/timing.json`, timingJson()]]));
  const files = (record: Record<string, unknown>) => ({ ...targeted(), [`${RUN}/run.json`]: runJson(record), ...cells });
  const codes = (record: Record<string, unknown>) => {
    const folder = evalFolder(files(record), false);
    earlier(folder);
    const r = run(['verify', 'eval', folder]);
    return (lastResult(r.stdout)?.diagnostics ?? []).map((d) => d.code);
  };
  assert.ok(codes({}).includes('RUN_TARGETED_MISSING'), 'a run that does not say it is targeted');
  assert.ok(!codes({ targeted: { against: 'RH0', equivalentToFull: false } }).includes('RUN_TARGETED_MISSING'));
});

test('GAP2: a run under a targeted definition must name the approved earlier evaluation', () => {
  const cells = Object.fromEntries(ARMS.map((a) => a.id).flatMap((arm) => [[`${RUN}/${arm}/1/1/grading.json`, gradingJson()], [`${RUN}/${arm}/1/1/timing.json`, timingJson()]]));
  const codes = (record: Record<string, unknown>) => {
    const folder = evalFolder({ ...targeted(), [`${RUN}/run.json`]: runJson(record), ...cells }, false);
    earlier(folder);
    return (lastResult(run(['verify', 'eval', folder]).stdout)?.diagnostics ?? []).map((d) => d.code);
  };
  assert.ok(codes({ targeted: { against: 'RH9', equivalentToFull: false } }).includes('RUN_TARGETED_MISSING'), 'a run that names another rehearsal');
  assert.ok(!codes({ targeted: { against: 'RH0', equivalentToFull: false } }).includes('RUN_TARGETED_MISSING'));
});
