/*---
id: TC744
guid: 61b28af9-b0bb-44f1-b75a-1193141a5531
verifies: [74bf6d27-8d97-436f-b3c2-945336fb41b7]
---*/
// Change Test Case of CHG68: it dies with the Change. It reads the declared states and holds that the new set covers every rule of the old rulesets (protection at least as good, friction not counted as protection).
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

const oldPromo = load('states/before-24951062.json'), oldInteg = load('states/before-24952357.json');
const newPromo = load('states/after-50-promoting.json'), newColl = load('states/after-20-collecting.json'), eq = load('states/equivalence.json');
const map: Record<string, string> = Object.fromEntries((eq?.equivalents ?? []).map((e: any) => [e.old, e.new]));
test('the new set is declared: 50 - promoting for main, 20 - collecting for kaal/**, active, no bypass actor', () => {
  assert.ok(newPromo && newColl, 'after-50-promoting.json and after-20-collecting.json exist');
  assert.equal(newPromo.name, '50 - promoting'); assert.equal(newColl.name, '20 - collecting');
  for (const r of [newPromo, newColl]) { assert.equal(r.enforcement, 'active'); assert.deepEqual(r.bypass_actors ?? [], [], 'no bypass actor'); }
  for (const p of oldPromo.conditions.ref_name.include) assert.ok(newPromo.conditions.ref_name.include.includes(p), 'main is covered: ' + p);
  for (const p of oldInteg.conditions.ref_name.include) assert.ok(newColl.conditions.ref_name.include.includes(p), 'collectors are covered: ' + p);
});
test('every rule of old promotion and of old integration is covered by the new set', () => {
  assert.ok(newPromo && newColl, 'the new states exist');
  assert.deepEqual(covered(oldPromo.rules, newPromo.rules, map), []);
  assert.deepEqual(covered(oldInteg.rules, newColl.rules, map), []);
});
test('the coverage check bites: a new set that drops a rule, an approval or a required check is not covered', () => {
  assert.ok(newPromo && newColl, 'the new states exist, so the check is applied to them');
  const p = oldPromo.rules as Rule[];
  assert.ok(covered(p, p.filter((r) => r.type !== 'code_scanning'), {}).length > 0);
  const fewer = JSON.parse(JSON.stringify(p)); fewer.find((r: Rule) => r.type === 'pull_request').parameters.required_approving_review_count = 0;
  assert.ok(covered(p, fewer, {}).length > 0);
  const nocheck = JSON.parse(JSON.stringify(p)); nocheck.find((r: Rule) => r.type === 'required_status_checks').parameters.required_status_checks.pop();
  assert.ok(covered(p, nocheck, {}).length > 0);
  assert.deepEqual(covered(p, p, {}), []);
});
test('the equivalence of every new CodeQL context to the old one is declared and says whether it is demonstrated (not assumed)', () => {
  assert.ok(eq, 'equivalence.json exists');
  assert.equal(eq.equivalents.length, 2);
  for (const e of eq.equivalents) { assert.equal(typeof e.demonstrated, 'boolean'); assert.ok(e.how && e.old && e.new); }
});

test('the approval rule of 10 - integrating moves into each family: collectors, wire, hotfix (and plan has its own), none is left without it', () => {
  const ten = load('states/before-27567865.json');
  assert.ok(ten, 'the export of 10 - integrating exists');
  const approval = (ten.rules as Rule[]).filter((r) => r.type === 'pull_request');
  for (const f of ['states/after-20-collecting.json', 'states/after-30-wiring.json', 'states/after-40-hotfixing.json', 'states/after-00-planning.json']) {
    const r = load(f);
    assert.ok(r, f + ' exists');
    assert.deepEqual(covered(approval, r.rules, map), [], f);
  }
});
