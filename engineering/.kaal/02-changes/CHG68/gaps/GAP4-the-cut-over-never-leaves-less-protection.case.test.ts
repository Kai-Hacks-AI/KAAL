/*---
id: TC747
guid: 8bc8fff3-1d46-4584-beda-473e7b744a16
verifies: [92bc58d0-55db-41df-adfa-94e1679ca84d]
---*/
// Change Test Case of CHG68: it dies with the Change. It simulates the declared cut-over over the declared states and holds that after every step, rollback included, the protection of main and the collectors is at least that of today.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const here = new URL('../', import.meta.url).pathname;
const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const load = (p: string) => (existsSync(join(here, p)) ? JSON.parse(readFileSync(join(here, p), 'utf8')) : null);

// Protection, not friction: a rule of the old set is covered when the new set holds a rule that protects at least as well. Stricter is not better by itself; less is never covered.
type Rule = { type: string; parameters?: any };
const rank = (r?: Rule[]) => Object.fromEntries((r ?? []).map((x) => [x.type, x.parameters ?? true]));
const names = (m: Record<string, string>, o: string) => m[o] ?? o;
const covered = (a: Rule[], b: Rule[], equiv: Record<string, string>): string[] => {
  const A = rank(a), B = rank(b), gaps: string[] = [];
  for (const t of Object.keys(A)) {
    if (!(t in B)) { gaps.push(t + ': missing'); continue; }
    const x = A[t], y = B[t];
    if (t === 'pull_request') {
      if (y.required_approving_review_count < x.required_approving_review_count) gaps.push('pull_request: fewer approvals');
      for (const k of ['dismiss_stale_reviews_on_push', 'require_code_owner_review', 'require_extra_approval_for_unattributed_changes', 'required_review_thread_resolution']) if (x[k] && !y[k]) gaps.push('pull_request: ' + k + ' dropped');
      if (!(y.allowed_merge_methods ?? []).every((m: string) => (x.allowed_merge_methods ?? []).includes(m))) gaps.push('pull_request: a merge method not allowed before');
    } else if (t === 'required_status_checks') {
      const have = new Set((y.required_status_checks ?? []).map((c: any) => c.context));
      for (const c of x.required_status_checks ?? []) if (!have.has(c.context) && !have.has(names(equiv, c.context))) gaps.push('required check ' + c.context + ' has no counterpart');
      if (x.strict_required_status_checks_policy && !y.strict_required_status_checks_policy) gaps.push('required checks: branch up to date dropped');
    } else if (t === 'code_scanning' || t === 'merge_queue') {
      if (JSON.stringify(x) !== JSON.stringify(y)) gaps.push(t + ': differs');
    }
  }
  return gaps;
};

const plan = load('cutover.json');
const oldPromo = load('states/before-24951062.json'), oldInteg = load('states/before-24952357.json');
const newPromo = load('states/after-50-promoting.json'), newColl = load('states/after-20-collecting.json'), eq = load('states/equivalence.json');
const map: Record<string, string> = Object.fromEntries((eq?.equivalents ?? []).map((e: any) => [e.old, e.new]));
type Step = { n: number; action: string; ruleset?: string };
// The set of active rulesets after a step; the effective rules of a class are the union of the active rulesets that target it.
const sim = (steps: Step[]) => {
  const active: Record<string, any> = { old_promotion: oldPromo, old_integration: oldInteg };
  const out: { n: number; main: string[]; collectors: string[] }[] = [];
  for (const s of steps) {
    if (s.action === 'create-active') active[s.ruleset!] = s.ruleset === '50_promoting' ? newPromo : newColl;
    if (s.action === 'disable' || s.action === 'delete') delete active[s.ruleset!];
    if (s.action === 'enable') active[s.ruleset!] = s.ruleset === 'old_promotion' ? oldPromo : s.ruleset === 'old_integration' ? oldInteg : active[s.ruleset!];
    const union = (names: string[]) => names.flatMap((n) => active[n]?.rules ?? []);
    out.push({ n: s.n, main: covered(oldPromo.rules, union(['old_promotion', '50_promoting']), map), collectors: covered(oldInteg.rules, union(['old_integration', '20_collecting']), map) });
  }
  return out;
};
test('the cut-over is declared: export first, create the new set beside the old, compare, witness, disable the old, compare again, a quiet period, only then delete', () => {
  assert.ok(plan, 'cutover.json exists');
  const a = plan.steps.map((s: Step) => s.action);
  for (const need of ['export', 'create-active', 'compare', 'witness', 'disable', 'quiet-period', 'delete']) assert.ok(a.includes(need), need);
  assert.equal(a[0], 'export');
  assert.ok(a.indexOf('create-active') < a.indexOf('compare') && a.indexOf('compare') < a.indexOf('witness') && a.indexOf('witness') < a.indexOf('disable') && a.indexOf('disable') < a.indexOf('quiet-period') && a.indexOf('quiet-period') < a.indexOf('delete'));
  assert.ok(plan.steps.some((s: Step, i: number) => s.action === 'compare' && i > a.indexOf('disable')), 'compared again after the old is disabled');
});
test('after every step the effective protection of main and of the collectors is at least that of today, never a gap', () => {
  assert.ok(plan && newPromo && newColl, 'the declarations exist');
  for (const r of sim(plan.steps)) { assert.deepEqual(r.main, [], 'main at step ' + r.n); assert.deepEqual(r.collectors, [], 'collectors at step ' + r.n); }
});
test('the rollback re-enables the old before the new is touched, and the protection holds at each step of it', () => {
  assert.ok(plan && newPromo && newColl, 'the declarations exist');
  const rb: Step[] = plan.rollback;
  const first = rb.findIndex((s) => s.action === 'disable' || s.action === 'delete');
  assert.ok(first > 0 && rb.slice(0, first).some((s) => s.action === 'enable'), 'the old is enabled before the new is removed');
  const after = sim([...plan.steps.filter((s: Step) => ['create-active', 'disable'].includes(s.action)), ...rb]);
  for (const r of after) { assert.deepEqual(r.main, [], 'main at step ' + r.n); assert.deepEqual(r.collectors, [], 'collectors at step ' + r.n); }
});
test('the simulation bites: disabling the old before the new exists is a gap', () => {
  assert.ok(newPromo && newColl, 'the declarations exist');
  const r = sim([{ n: 1, action: 'disable', ruleset: 'old_promotion' }]);
  assert.ok(r[0].main.length > 0);
});
