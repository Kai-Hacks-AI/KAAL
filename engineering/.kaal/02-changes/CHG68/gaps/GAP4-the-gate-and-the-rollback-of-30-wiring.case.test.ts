/*---
id: TC751
guid: 99a94438-693d-484b-9f5d-8d0dad1587ac
verifies: [92bc58d0-55db-41df-adfa-94e1679ca84d]
---*/
// Change Test Case of CHG68 (amendment 2): it dies with the Change. The order of the gate (witness, then the new set alone must PASS, only then disable), the in-place amendment of 30 - wiring, and a rollback that restores its exported state; the protection of wiring and hotfixing is simulated at every step.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const here = new URL('../', import.meta.url).pathname;
const load = (p: string) => (existsSync(join(here, p)) ? JSON.parse(readFileSync(join(here, p), 'utf8')) : null);
const rx = (pat: string) => {
  const p = pat.replace(/^refs\/heads\//, ''); let o = '';
  for (let i = 0; i < p.length; i++) {
    if (p.startsWith('**/', i)) { o += '(?:[^/]+/)*'; i += 2; } else if (p.startsWith('**', i)) { o += '[^/]+'; i += 1; } else if (p[i] === '*') o += '[^/]+'; else o += p[i].replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + o + '$');
};
const hit = (rs: any, name: string) => (rs.conditions.ref_name.include as string[]).some((p) => (p === '~DEFAULT_BRANCH' ? name === 'main' : rx(p).test(name))) && !(rs.conditions.ref_name.exclude ?? []).some((p: string) => rx(p).test(name));
type Step = { n: number; action: string; ruleset?: string; from?: string; requires?: string };
const states: Record<string, string> = { old_promotion: 'states/before-24951062.json', old_integration: 'states/before-24952357.json', '10_integrating': 'states/before-27567865.json', '30_wiring': 'states/before-27362106.json' };
const afterOf: Record<string, string> = { '50_promoting': 'states/after-50-promoting.json', '20_collecting': 'states/after-20-collecting.json', '30_wiring': 'states/after-30-wiring.json', '40_hotfixing': 'states/after-40-hotfixing.json', '00_planning': 'states/after-00-planning.json', '21_collector_names': 'states/after-21-collector-names.json', '41_hotfix_names': 'states/after-41-hotfix-names.json', '01_plan_names': 'states/after-01-plan-names.json' };
const plan = load('cutover.json');
const rulesOf = (active: Record<string, any>, branch: string) => Object.values(active).filter((r) => hit(r, branch)).flatMap((r) => r.rules.map((x: any) => x.type + (x.type === 'pull_request' ? ':' + (x.parameters?.required_approving_review_count ?? 0) : '')));
const need = (branch: string) => (branch === 'wire/x' ? ['non_fast_forward', 'pull_request:1'] : ['pull_request:1']);
const run = (steps: Step[], branch: string) => {
  const active: Record<string, any> = Object.fromEntries(['old_promotion', 'old_integration', '10_integrating', '30_wiring'].map((k) => [k, load(states[k])]));
  const bad: string[] = [];
  for (const s of steps) {
    if (s.action === 'create-active' || s.action === 'amend') active[s.ruleset!] = load(afterOf[s.ruleset!] ?? states[s.ruleset!]);
    if (s.action === 'enable') active[s.ruleset!] = load(states[s.ruleset!]);
    if (s.action === 'restore') active[s.ruleset!] = load(s.from!);
    if (s.action === 'disable' || s.action === 'delete') delete active[s.ruleset!];
    const have = rulesOf(active, branch);
    for (const x of need(branch)) if (!have.includes(x)) bad.push('step ' + s.n + ' (' + s.action + ' ' + (s.ruleset ?? '') + '): ' + branch + ' lacks ' + x);
  }
  return bad;
};
test('the gate is ordered: witness, then the new set alone must PASS, and only then is the old disabled; the old CodeQL equivalence is established before', () => {
  assert.ok(plan, 'cutover.json exists');
  const a: string[] = plan.steps.map((s: Step) => s.action);
  const alone = plan.steps.find((s: Step) => s.action === 'compare-new-alone');
  assert.ok(alone, 'compare-new-alone exists');
  assert.ok(a.indexOf('witness') < a.indexOf('compare-new-alone'), 'the witness precedes the independent parity gate');
  assert.equal(alone.requires, 'PASS', 'the gate requires PASS (UNKNOWN or an undemonstrated equivalence stops)');
  assert.ok(a.indexOf('compare-new-alone') < a.indexOf('disable'), 'before the old is disabled');
});
test('30 - wiring is amended in place by a declared step, and the rollback restores its exported state instead of disabling it', () => {
  assert.ok(plan, 'cutover.json exists');
  const amend = plan.steps.find((s: Step) => s.action === 'amend' && s.ruleset === '30_wiring');
  assert.ok(amend, 'an amend step for 30 - wiring');
  assert.ok(plan.steps.some((s: Step) => s.action === 'export'), 'its state is exported first');
  assert.ok(!plan.steps.some((s: Step) => s.action === 'create-active' && s.ruleset === '30_wiring'), '30 - wiring exists already and is not created');
  const restore = plan.rollback.find((s: Step) => s.action === 'restore' && s.ruleset === '30_wiring');
  assert.ok(restore && restore.from === 'states/before-27362106.json', 'the rollback restores the exported state');
  assert.ok(!plan.rollback.some((s: Step) => s.action === 'disable' && s.ruleset === '30_wiring'), 'the rollback never disables 30 - wiring');
});
test('wiring and hotfixing keep their protection (non-fast-forward, approval) after every step of the cut-over and of the rollback', () => {
  assert.ok(plan, 'cutover.json exists');
  for (const b of ['wire/x', 'hotfix/x']) {
    assert.deepEqual(run(plan.steps, b), [], b + ' during the cut-over');
    const upTo = plan.steps.filter((s: Step) => ['create-active', 'amend', 'disable'].includes(s.action));
    assert.deepEqual(run([...upTo, ...plan.rollback.map((s: Step, i: number) => ({ ...s, n: 100 + i }))], b), [], b + ' during the rollback');
  }
});
test('the simulation bites: disabling 30 - wiring without restoring it loses non-fast-forward on wiring', () => {
  assert.ok(plan, 'cutover.json exists');
  assert.ok(run([{ n: 1, action: 'disable', ruleset: '30_wiring' }], 'wire/x').length > 0);
});
