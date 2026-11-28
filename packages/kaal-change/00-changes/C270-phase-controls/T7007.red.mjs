// Case change/T7007 tests: change/G22
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { limitPlan } from '../../lib/limit-plan.mjs';
import { observePlanRed } from '../../lib/observe-plan-red.mjs';
import { holdPlanVerdicts } from '../../lib/hold-plan-verdicts.mjs';
import { limitDoTurn } from '../../lib/limit-do-turn.mjs';
import { holdDoGreen } from '../../lib/hold-do-green.mjs';
import { freezeDoCases } from '../../lib/freeze-do-cases.mjs';
import { adding, implementing, record } from './fixtures.mjs';
export const id = 'change/T7007';
export const tests = ['change/G22'];
export const closes = ['change/G22'];
export const title = 'the six judges are pure: deterministic, independent of the order of the commits, and free of file, process, network, Git and host words';
const JUDGES = { limitPlan, observePlanRed, holdPlanVerdicts, limitDoTurn, holdDoGreen, freezeDoCases };
const FILES = ['phase-commits', 'limit-plan', 'observe-plan-red', 'hold-plan-verdicts', 'limit-do-turn', 'hold-do-green', 'freeze-do-cases'];
export function run() {
  const commits = [adding(['T8'], { id: 'c1' }), record({ T1: 'GREEN' }, { id: 'c2' }), implementing({ T1: 'GREEN', T2: 'RED', T3: 'RED' }, { T1: 'GREEN', T2: 'GREEN', T3: 'GREEN' }, { id: 'c3' })];
  for (const [name, judge] of Object.entries(JUDGES)) {
    const forward = judge({ commits });
    assert.deepEqual(judge({ commits: [...commits].reverse() }), forward, name + ' depends on the order of the commits');
    assert.deepEqual(judge({ commits: structuredClone(commits) }), forward, name + ' is not deterministic');
  }
  for (const f of FILES) {
    const text = readFileSync(new URL('../../lib/' + f + '.mjs', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(text, /node:(fs|child_process|net|http|https|os)|process\.|fetch\(|\bgit\b/, f + ' reaches outside its facts');
    assert.doesNotMatch(text, /github|pull request|workflow|\.github/i, f + ' names a host');
  }
}
test(id, () => run());
