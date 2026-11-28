// Case change/T7009 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { limitPlan } from '../../lib/limit-plan.mjs';
import { observePlanRed } from '../../lib/observe-plan-red.mjs';
import { holdPlanVerdicts } from '../../lib/hold-plan-verdicts.mjs';
import { limitDoTurn } from '../../lib/limit-do-turn.mjs';
import { holdDoGreen } from '../../lib/hold-do-green.mjs';
import { freezeDoCases } from '../../lib/freeze-do-cases.mjs';
import { adding, implementing } from './fixtures.mjs';
export const id = 'change/T7009';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'a refactoring is its own loop inside the same Change: a PLAN step adds a new RED Case, a DO step turns it, and an implementation commit that turns no Case is a no-turn finding, not an exemption';
const PLAN = [limitPlan, observePlanRed, holdPlanVerdicts];
const DO = [limitDoTurn, holdDoGreen, freezeDoCases];
export function run() {
  // Red, green, then refactor as another red, green loop in the same Change: every control passes at every step.
  const plan = [adding(['T20'], { before: { T1: 'GREEN' }, id: 'refactor-plan' })];
  for (const judge of PLAN) assert.equal(judge({ commits: plan }).verdict, 'PASS', judge.name + ' failed the PLAN of a refactoring');
  const done = [implementing({ T1: 'GREEN', T20: 'RED' }, { T1: 'GREEN', T20: 'GREEN' }, { id: 'refactor-do' })];
  for (const judge of DO) assert.equal(judge({ commits: done }).verdict, 'PASS', judge.name + ' failed the DO of a refactoring');
  // A refactoring done in place, with no Case that turns, is the finding.
  const inPlace = limitDoTurn({ commits: [implementing({ T1: 'GREEN' }, { T1: 'GREEN' }, { id: 'refactor-in-place' })] });
  assert.equal(inPlace.verdict, 'FAIL');
  assert.deepEqual(inPlace.findings.map((f) => [f.kind, f.commit]), [['no-turn', 'refactor-in-place']]);
  assert.equal(holdDoGreen({ commits: [implementing({ T1: 'GREEN' }, { T1: 'GREEN' })] }).verdict, 'PASS', 'a refactoring that keeps every verdict was said to regress');
}
test(id, () => run());
