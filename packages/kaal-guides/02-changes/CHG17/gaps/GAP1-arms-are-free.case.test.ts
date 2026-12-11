/*---
id: TC65
guid: 74afc666-26a2-4456-8f70-745eafbb7782
verifies: [7c6ca2b5-359d-44a1-9fcf-18ed0eabff93]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { definition, evalFolder, withKaal } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const ARMS = ['bare', 'agents', 'skill', 'script'];
const arm = (id: string) => ({ id, couldShow: `what ${id} adds`, gives: `what the agent receives at ${id}` });
const verify = (arms: unknown[]) => {
  const r = run(['verify', 'eval', evalFolder(withKaal({ arms }))]);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code) };
};

test('GAP1: arms that are not Bare, Agents, Skill, Script in that order are FAIL ARMS_ESCALATION', () => {
  const bad: unknown[][] = [
    [{ id: 'A', couldShow: 'x' }, { id: 'B', couldShow: 'y' }],
    ARMS.slice(1).map(arm),
    [...ARMS].reverse().map(arm),
    [...ARMS, 'extra'].map(arm),
  ];
  for (const arms of bad) {
    const v = verify(arms);
    assert.equal(v.exit, 1, JSON.stringify(arms));
    assert.ok(v.codes.includes('ARMS_ESCALATION'), `${v.codes}`);
  }
});

test('GAP1: an arm that does not say what the agent receives (gives) is FAIL ARMS_ESCALATION', () => {
  const v = verify(ARMS.map((id) => ({ id, couldShow: `what ${id} adds` })));
  assert.equal(v.exit, 1);
  assert.ok(v.codes.includes('ARMS_ESCALATION'), `${v.codes}`);
});

test('GAP1: the four arms in order raise no arm diagnostic', () => {
  const v = verify(ARMS.map(arm));
  assert.ok(!v.codes.includes('ARMS_ESCALATION'), `${v.codes}`);
  assert.ok(definition().kaal);
});
