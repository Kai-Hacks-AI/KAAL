/*---
id: TC748
guid: 8995fd91-8c89-47f9-af7b-68b3bc4032de
verifies: [e6904442-dbdb-4db8-a4b8-5ce949b182bd]
---*/
// Change Test Case of CHG68: it dies with the Change. The pattern matcher is calibrated against what GitHub really matched (read-only observations of 2026-12-15) before it judges the declared naming and protection rulesets.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const here = new URL('../', import.meta.url).pathname;
const load = (p: string) => (existsSync(join(here, p)) ? JSON.parse(readFileSync(join(here, p), 'utf8')) : null);
// GitHub's matching as observed: `*` stays inside one path segment; `**` as the last segment is one more segment; `**` followed by `/` spans any number of segments.
const rx = (pat: string) => {
  const p = pat.replace(/^refs\/heads\//, '');
  let o = '';
  for (let i = 0; i < p.length; i++) {
    if (p.startsWith('**/', i)) { o += '(?:[^/]+/)*'; i += 2; }
    else if (p.startsWith('**', i)) { o += '[^/]+'; i += 1; }
    else if (p[i] === '*') o += '[^/]+';
    else o += p[i].replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + o + '$');
};
const matches = (patterns: string[], name: string, exclude: string[] = []) => patterns.some((p) => rx(p).test(name)) && !exclude.some((p) => rx(p).test(name));
test('the matcher reproduces what GitHub really matched for the live rulesets (calibration)', () => {
  const cal = load('states/calibration.json');
  assert.ok(cal, 'calibration.json exists');
  for (const [name, ids] of Object.entries<string[]>(cal.names)) {
    if (name === 'main') continue;
    const got = Object.entries<string[]>(cal.rulesets).filter(([, pats]) => matches(pats, name)).map(([id]) => id).sort();
    assert.deepEqual(got, [...ids].sort(), name);
  }
});
const shapes: Record<string, { ok: string[]; bad: string[] }> = {
  collector: { ok: ['kaal/engineering/x', 'kaal/hosts/y-z'], bad: ['kaal/x', 'kaal/engineering/x/y', 'kaal/engineering/x/y/z'] },
  hotfix: { ok: ['hotfix/x'], bad: ['hotfix/x/y', 'hotfix/x/y/z'] },
  plan: { ok: ['plan/x'], bad: ['plan/x/y', 'plan/x/y/z'] },
  wire: { ok: ['wire/x'], bad: ['wire/x/y', 'wire/x/y/z'] },
};
const naming: Record<string, string> = { collector: 'states/after-21-collector-names.json', hotfix: 'states/after-11-hotfix-names.json', plan: 'states/after-12-plan-names.json', wire: 'states/before-29263915.json' };
test('each family has a naming ruleset that refuses creation of every off-shape name and of no name of the shape', () => {
  for (const [fam, sh] of Object.entries(shapes)) {
    const r = load(naming[fam]);
    assert.ok(r, fam + ': the naming ruleset is declared in ' + naming[fam]);
    assert.ok(r.rules.some((x: any) => x.type === 'creation'), fam + ': it refuses creation');
    assert.equal(r.enforcement, 'active');
    const inc = r.conditions.ref_name.include, exc = r.conditions.ref_name.exclude ?? [];
    for (const n of sh.bad) assert.ok(matches(inc, n, exc), fam + ': refuses ' + n);
    for (const n of sh.ok) assert.ok(!matches(inc, n, exc), fam + ': allows ' + n);
  }
});
test('every name of a shape is matched by the protection ruleset of its family, and plan/<name> has one of its own', () => {
  const prot: Record<string, string> = { collector: 'states/after-20-collecting.json', hotfix: 'states/before-27567865.json', plan: 'states/after-13-plan.json', wire: 'states/before-27362106.json' };
  for (const [fam, sh] of Object.entries(shapes)) {
    const r = load(prot[fam]);
    assert.ok(r, fam + ': the protection ruleset is declared in ' + prot[fam]);
    for (const n of sh.ok) assert.ok(matches(r.conditions.ref_name.include, n, r.conditions.ref_name.exclude ?? []), fam + ': protects ' + n);
  }
  const plan = load(prot.plan);
  assert.ok(plan.rules.some((x: any) => x.type === 'non_fast_forward') && plan.rules.some((x: any) => x.type === 'deletion'), 'a plan branch cannot be rewritten or deleted');
});
test('an unknown capability is refused where it can be expressed: the collector naming ruleset excludes exactly the known capabilities', () => {
  const r = load(naming.collector);
  assert.ok(r, 'declared');
  const exc: string[] = r.conditions.ref_name.exclude ?? [];
  for (const cap of ['kaal-boots', 'kaal-changes', 'kaal-guards', 'kaal-guides', 'kaal-hosts', 'kaal-packages', 'kaal-plans', 'kaal-releases', 'kaal-reviews', 'kaal-shares', 'kaal-tests', 'engineering'])
    assert.ok(matches(r.conditions.ref_name.include, 'kaal/' + cap.replace(/^kaal-/, '') + '/x', exc) === false, cap + ' is allowed');
  assert.ok(matches(r.conditions.ref_name.include, 'kaal/nonsense/x', exc), 'an unknown capability is refused');
});
