/*---
id: TC750
guid: 747162e5-21b0-4a3e-b3b3-887fe5f104c1
verifies: [f25837ee-1526-49db-a664-e1fc73cf6c23]
---*/
// Change Test Case of CHG68: it dies with the Change. The new set alone, without the old rulesets, against every observed branch name and family.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const here = new URL('../', import.meta.url).pathname;
const load = (p: string) => (existsSync(join(here, p)) ? JSON.parse(readFileSync(join(here, p), 'utf8')) : null);
// GitHub's matching as observed (see TC748): `*` inside one segment, `**` last = one more segment, `**` + `/` = any number.
const rx = (pat: string) => {
  const p = pat.replace(/^refs\/heads\//, ''); let o = '';
  for (let i = 0; i < p.length; i++) {
    if (p.startsWith('**/', i)) { o += '(?:[^/]+/)*'; i += 2; } else if (p.startsWith('**', i)) { o += '[^/]+'; i += 1; } else if (p[i] === '*') o += '[^/]+'; else o += p[i].replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + o + '$');
};
const hit = (rs: any, name: string) => rs.enforcement === 'active' && (rs.conditions.ref_name.include as string[]).some((p) => (p === '~DEFAULT_BRANCH' ? name === 'main' : rx(p).test(name))) && !(rs.conditions.ref_name.exclude ?? []).some((p: string) => rx(p).test(name));
type Rule = { type: string; parameters?: any };
const rank = (r: Rule[]) => Object.fromEntries(r.map((x) => [x.type, x.parameters ?? true]));
const gaps = (oldRules: Rule[], newRules: Rule[]) => {
  const A = rank(oldRules), B = rank(newRules), g: string[] = [];
  for (const t of Object.keys(A)) {
    if (['creation', 'update'].includes(t)) continue;
    if (!(t in B)) { g.push(t + ': missing'); continue; }
    if (t === 'pull_request') { if (B[t].required_approving_review_count < A[t].required_approving_review_count) g.push('pull_request: fewer approvals'); if (A[t].required_review_thread_resolution && !B[t].required_review_thread_resolution) g.push('pull_request: thread resolution dropped'); }
  }
  return g;
};
const oldSets: Record<string, string> = { '24951062': 'states/before-24951062.json', '24952357': 'states/before-24952357.json', '27362106': 'states/before-27362106.json', '27567865': 'states/before-27567865.json' };
const newFiles = ['states/after-00-planning.json', 'states/after-20-collecting.json', 'states/after-30-wiring.json', 'states/after-40-hotfixing.json', 'states/after-50-promoting.json'];
test('for every observed branch name the new set alone covers every protecting rule of the old set, wiring and hotfixing included', () => {
  const cal = load('states/calibration.json');
  const news = newFiles.map((f) => load(f));
  assert.ok(news.every(Boolean), 'the new rulesets are declared: ' + newFiles.filter((f) => !load(f)).join(', '));
  const cover: Record<string, string[]> = {};
  for (const [name, ids] of Object.entries<string[]>(cal.names)) {
    const olds = ids.filter((i) => oldSets[i]).flatMap((i) => load(oldSets[i])?.rules ?? []);
    const nu = news.filter((r) => hit(r, name)).flatMap((r) => r.rules);
    cover[name] = gaps(olds, nu);
  }
  for (const [name, g] of Object.entries(cover)) assert.deepEqual(g, [], name + ' is protected at least as well by the new set alone');
  for (const n of ['wire/x', 'hotfix/x', 'kaal/x', 'kaal/engineering/x', 'main']) assert.ok(n in cover, n + ' is part of the comparison');
});
test('the cut-over compares the new set alone, for all four families, before the old is disabled; the witnesses name wiring and hotfixing', () => {
  const plan = load('cutover.json');
  assert.ok(plan, 'cutover.json exists');
  const a: string[] = plan.steps.map((s: any) => s.action);
  assert.ok(a.includes('compare-new-alone'), 'a step compares the new set alone');
  assert.ok(a.indexOf('compare-new-alone') < a.indexOf('disable'), 'before the old is disabled');
  const step = plan.steps.find((s: any) => s.action === 'compare-new-alone');
  for (const f of ['main', 'collector', 'wiring', 'hotfixing']) assert.ok((step.families ?? []).includes(f), f);
  const w = existsSync(join(here, 'witnesses.md')) ? readFileSync(join(here, 'witnesses.md'), 'utf8') : '';
  for (const f of ['wiring', 'hotfixing']) assert.match(w, new RegExp('\\| ' + f + ' \\|'), f + ' has witness rows');
});
