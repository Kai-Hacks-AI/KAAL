/*---
id: TC98
guid: ea2c33d7-d86d-40fb-bcd4-88eb12e360fa
verifies: [01d5e7d6-bfae-4eff-ad3f-f4723dd13436]
---*/
import assert from 'node:assert/strict';
import { cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { lastResult, run } from './fixtures/command.ts';
import { ARMS, DIGESTS, GUID, RUN, definition, evalFolder, gradingJson, sri, timingJson, withKaal } from './fixtures/eval-folder.ts';

type Diagnostic = { code: string; message: string };
const verify = (directory: string, ...flags: string[]) => {
  const r = run(['verify', 'eval', directory, ...flags]);
  const result = lastResult(r.stdout);
  const diagnostics: Diagnostic[] = result?.diagnostics ?? [];
  return { exit: r.status, outcome: result?.outcome, diagnostics, codes: [...new Set(diagnostics.map((d) => d.code))] };
};
const QUALITY = [
  { id: 'correctness', text: 'The artifact does what it claims on hidden cases.', scale: 2, anchors: { 0: 'fails them', 1: 'passes some', 2: 'passes all' } },
  { id: 'usability', text: 'A fresh agent that reads only the artifact does the job.', scale: 2, anchors: { 0: 'cannot', 1: 'with guessing', 2: 'at once' } },
];
const base = definition();
const GOOD = { question: 'Does each increment of guidance improve the produced Skill on one representative task?', limits: 'One task, one harness, one run per arm: no claim of statistical generalisation.', basis: 'A first look at whether the increments are worth a larger design.' };
const kaalOf = (exploratory: unknown, patch: Record<string, unknown> = {}) => ({
  repeats: 1, tasks: { 1: { ...(base.kaal as any).tasks[1], kind: 'authoring', quality: QUALITY } }, ...(exploratory === undefined ? {} : { exploratory }), ...patch,
});
const exploratory = (patch: Record<string, unknown> = {}, remove: string[] = []) => {
  const declared: Record<string, unknown> = { ...GOOD, ...patch };
  for (const key of remove) delete declared[key];
  return declared;
};
const definitionOnly = (kaal: Record<string, unknown>) => verify(evalFolder(withKaal(kaal), false), '--definition');
const equivalent = (...entries: unknown[]) => exploratory({ equivalent: entries });
const entry = (arm: string, to: string, reason = 'the script adds nothing the skill does not already give') => ({ arm, to, reason });

// A recorded run of one fresh run per arm (repeats 1); `arms` says which cells hold results.
const runOf = (kaal: Record<string, unknown>, arms: string[], extra: Record<string, string> = {}) => {
  const text = JSON.stringify(definition(kaal));
  const present = ARMS.map((arm) => arm.id).filter((arm) => arms.includes(arm));
  const files: Record<string, string> = {
    'evals.json': text, [`${RUN}/evals.json`]: text,
    [`${RUN}/run.json`]: JSON.stringify({ complete: true, definition: { guid: GUID, digest: sri(text) }, digests: DIGESTS }),
    [`${RUN}/benchmark.json`]: JSON.stringify({ arms: Object.fromEntries(present.map((arm) => [arm, { passed: 2, failed: 0, total: 2 }])) }),
    ...Object.fromEntries(present.flatMap((arm) => [[`${RUN}/${arm}/1/grading.json`, gradingJson()], [`${RUN}/${arm}/1/timing.json`, timingJson()], [`${RUN}/${arm}/1/work/SKILL.md`, '# produced\n']])),
    ...extra,
  };
  return verify(evalFolder(files, false));
};
const SCRIPT_EQUIVALENT = kaalOf(equivalent(entry('script', 'skill')));
const THREE = ['bare', 'agents', 'skill'];

test('a declared exploratory definition with one repeat passes without a waiver and says it is not a qualification', () => {
  const v = definitionOnly(kaalOf(exploratory()));
  assert.ok(!v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
  assert.ok(!v.codes.includes('EXPLORATORY_INVALID'), `${v.codes}`);
  assert.equal(v.exit, 0, JSON.stringify(v));
  const note = v.diagnostics.find((d) => d.code === 'EXPLORATORY_NOT_QUALIFYING');
  assert.ok(note, `the verdict carries the note: ${v.codes}`);
  assert.ok(note!.message.includes('not a qualification'), note!.message);
});

test('without the declaration one repeat stays FAIL REPEATS_TOO_FEW', () => {
  const v = definitionOnly(kaalOf(undefined));
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('REPEATS_TOO_FEW'), `${v.codes}`);
  assert.ok(!v.codes.includes('EXPLORATORY_NOT_QUALIFYING'), `${v.codes}`);
});

test('each missing or empty declaration field is FAIL EXPLORATORY_INVALID', () => {
  for (const field of ['question', 'limits', 'basis']) {
    for (const patch of [{ remove: [field] }, { blank: field }]) {
      const declared = patch.remove ? exploratory({}, patch.remove) : exploratory({ [patch.blank as string]: '  ' });
      const v = definitionOnly(kaalOf(declared));
      assert.equal(v.exit, 1, `${field}: ${JSON.stringify(v)}`);
      assert.ok(v.codes.includes('EXPLORATORY_INVALID'), `${field}: ${v.codes}`);
    }
  }
  const v = definitionOnly(kaalOf('exploratory'));
  assert.ok(v.codes.includes('EXPLORATORY_INVALID'), `not an object: ${v.codes}`);
});

test('exploratory together with targeted is FAIL EXPLORATORY_INVALID', () => {
  const v = definitionOnly(kaalOf(exploratory(), { targeted: { against: 'RH0', reason: 'x', basis: { from: DIGESTS, changed: ['package.json'] }, approval: { by: 'Owner', ref: 'x' } } }));
  assert.ok(v.codes.includes('EXPLORATORY_INVALID'), `${v.codes}`);
  assert.equal(v.exit, 1, JSON.stringify(v));
});

test('an equivalence for bare, or to an arm that is not earlier, is FAIL EXPLORATORY_INVALID', () => {
  for (const bad of [entry('bare', 'agents'), entry('agents', 'skill'), entry('skill', 'skill'), entry('script', 'unknown')]) {
    const v = definitionOnly(kaalOf(equivalent(bad)));
    assert.ok(v.codes.includes('EXPLORATORY_INVALID'), `${JSON.stringify(bad)}: ${v.codes}`);
    assert.equal(v.exit, 1, `${JSON.stringify(bad)}`);
  }
});

test('duplicate, chained, self-mapping, reasonless and malformed equivalents are each FAIL EXPLORATORY_INVALID', () => {
  const cases: Record<string, unknown[]> = {
    'script listed twice with different to': [entry('script', 'skill'), entry('script', 'agents')],
    'the same pair listed twice': [entry('script', 'skill'), entry('script', 'skill')],
    'a chain script to skill to agents': [entry('script', 'skill'), entry('skill', 'agents')],
    'an arm equivalent to itself': [entry('script', 'script')],
    'an empty reason': [entry('script', 'skill', '  ')],
    'a bare string entry': ['script'],
  };
  for (const [what, entries] of Object.entries(cases)) {
    const v = definitionOnly(kaalOf(equivalent(...entries)));
    assert.ok(v.codes.includes('EXPLORATORY_INVALID'), `${what}: ${v.codes}`);
    assert.equal(v.exit, 1, what);
  }
});

test('a run whose script arm is declared equivalent to skill needs no script cell, counts nothing for it and carries the note', () => {
  const v = runOf(SCRIPT_EQUIVALENT, THREE);
  assert.ok(!v.codes.includes('RUN_CELL_MISSING') && !v.codes.includes('RUN_WORK_MISSING'), `${JSON.stringify(v.diagnostics)}`);
  assert.ok(!v.codes.includes('RUN_EVIDENCE_EMPTY') && !v.codes.includes('RUN_COUNTS'), `${v.codes}`);
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
  const note = v.diagnostics.find((d) => d.code === 'EXPLORATORY_NOT_QUALIFYING');
  assert.ok(note && note.message.includes('not a qualification'), `${JSON.stringify(v.diagnostics)}`);
});

test('a run that holds a cell for the equivalent arm is FAIL EQUIVALENT_ARM_HAS_RESULTS', () => {
  const v = runOf(SCRIPT_EQUIVALENT, [...THREE, 'script']);
  assert.equal(v.exit, 1, JSON.stringify(v));
  assert.ok(v.codes.includes('EQUIVALENT_ARM_HAS_RESULTS'), `${v.codes}`);
});

test('a missing cell of an arm that was not declared equivalent stays UNKNOWN RUN_CELL_MISSING', () => {
  const v = runOf(SCRIPT_EQUIVALENT, ['bare', 'agents']);
  assert.ok(v.diagnostics.some((d) => d.code === 'RUN_CELL_MISSING' && d.message.includes('/skill/')), JSON.stringify(v.diagnostics));
  assert.equal(v.outcome, 'UNKNOWN', JSON.stringify(v));
});

// An exploratory result is never a qualifying baseline: a targeted definition may narrow only an earlier evaluation that passes the full standard.
test('a targeted definition whose earlier baseline is exploratory is FAIL TARGETED_AGAINST_INVALID, with or without a retained-run reference', () => {
  const TARGET = { against: 'RH0', reason: 'only package.json differs', basis: { from: DIGESTS, changed: ['package.json'] }, approval: { by: 'Owner', ref: 'scope approved before execution' } };
  for (const retained of [false, true]) {
    const target = { ...TARGET, basis: { ...TARGET.basis, ...(retained ? { run: { ref: 'retained run of RH0' } } : {}) } };
    const folder = evalFolder(withKaal({ repeats: 1, tasks: { 1: { ...(base.kaal as any).tasks[1], kind: 'authoring', quality: QUALITY } }, targeted: target }), false);
    // The baseline is otherwise valid: it declares itself exploratory, pins the same digests and holds a run.
    cpSync(evalFolder({ 'evals.json': JSON.stringify(definition({ digests: DIGESTS, ...kaalOf(exploratory()) })) }, true), join(dirname(folder), 'RH0'), { recursive: true });
    const v = verify(folder, '--definition');
    assert.ok(v.codes.includes('TARGETED_AGAINST_INVALID'), `retained ${retained}: ${v.codes}`);
    assert.equal(v.exit, 1, `retained ${retained}: ${JSON.stringify(v)}`);
  }
});
