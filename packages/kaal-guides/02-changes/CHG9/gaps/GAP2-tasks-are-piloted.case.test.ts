/*---
id: TC39
guid: a04ca918-d89c-4541-ab68-aa8ee5aa784d
verifies: [751f7c10-1cd1-40da-b855-767ad99b3204]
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
