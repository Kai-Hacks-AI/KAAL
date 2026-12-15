/*---
id: TC749
guid: dc0f9f09-b702-48ee-8fde-ab4c0d587cab
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Standing Test Case from engineering/CHG68: it stays after the Change. The read-only comparator `ruleset-compare.sh` over fixtures of the answer of GET /rules/branches/<branch>: overlaps, weaker or missing rules, the four families, and an equivalence that is not demonstrated.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');

const tool = join(repo, 'engineering/13-source/github/scripts/ruleset-compare.sh');
const rule = (type: string, id: number, parameters?: any) => ({ type, ruleset_source_type: 'Repository', ruleset_source: 'o/r', ruleset_id: id, ...(parameters ? { parameters } : {}) });
const pr = (n: number, extra: any = {}) => ({ required_approving_review_count: n, dismiss_stale_reviews_on_push: true, require_code_owner_review: false, required_review_thread_resolution: true, allowed_merge_methods: ['squash'], ...extra });
const base = [rule('deletion', 1), rule('non_fast_forward', 1), rule('pull_request', 1, pr(1)), rule('required_status_checks', 1, { strict_required_status_checks_policy: true, required_status_checks: [{ context: 'route' }] })];
const run = (files: Record<string, unknown>, args: string[]) => {
  const d = mkdtempSync(join(tmpdir(), 'chg68c-'));
  for (const [k, v] of Object.entries(files)) { mkdirSync(join(d, k, '..'), { recursive: true }); writeFileSync(join(d, k), JSON.stringify(v)); }
  const r = spawnSync('bash', [tool, join(d, 'before'), join(d, 'after'), ...args], { encoding: 'utf8' });
  let out: any = null; try { out = JSON.parse(r.stdout); } catch { /* none */ }
  return { code: r.status, out };
};
const both = ['--branch', 'main', '--branch', 'kaal/engineering/x'];
const same = { 'before/main.json': base, 'after/main.json': base, 'before/kaal__engineering__x.json': base, 'after/kaal__engineering__x.json': base };
test('the tool exists and an equal set on main and on a collector is PASS', () => {
  assert.ok(existsSync(tool), 'ruleset-compare.sh exists');
  const r = run(same, both);
  assert.equal(r.code, 0); assert.equal(r.out.outcome, 'PASS');
});
test('a rule that is missing or weaker on either branch is FAIL and names the rule and the branch', () => {
  assert.ok(existsSync(tool), 'ruleset-compare.sh exists');
  const lost = run({ ...same, 'after/kaal__engineering__x.json': base.filter((x) => x.type !== 'non_fast_forward') }, both);
  assert.equal(lost.code, 1); assert.match(JSON.stringify(lost.out), /non_fast_forward/); assert.match(JSON.stringify(lost.out), /kaal\/engineering\/x/);
  const weaker = run({ ...same, 'after/main.json': [...base.slice(0, 2), rule('pull_request', 1, pr(0)), base[3]] }, both);
  assert.equal(weaker.code, 1); assert.match(JSON.stringify(weaker.out), /pull_request/);
});
test('an overlap is read as one effective rule: the same rule supplied by two rulesets is not lost when one goes', () => {
  assert.ok(existsSync(tool), 'ruleset-compare.sh exists');
  const overlapped = [...base, rule('pull_request', 2, pr(1, { required_review_thread_resolution: false }))];
  const r = run({ ...same, 'before/main.json': overlapped, 'after/main.json': base }, both);
  assert.equal(r.code, 0, JSON.stringify(r.out));
});
test('an extra rule in the new set is not a failure, and stricter is not reported as better', () => {
  assert.ok(existsSync(tool), 'ruleset-compare.sh exists');
  const r = run({ ...same, 'after/main.json': [...base, rule('creation', 9)] }, both);
  assert.equal(r.code, 0);
});
test('a branch or an answer that cannot be read is UNKNOWN, and main without a collector (or the reverse) is UNKNOWN, never PASS', () => {
  assert.ok(existsSync(tool), 'ruleset-compare.sh exists');
  assert.equal(run({ ...same, 'after/main.json': 'not a list' }, both).code, 2);
  assert.equal(run(same, ['--branch', 'main']).code, 2);
  assert.equal(run(same, ['--branch', 'kaal/engineering/x']).code, 2);
  const missing = run({ 'before/main.json': base, 'after/main.json': base }, both);
  assert.equal(missing.code, 2);
});
test('all four families (main, collector, wiring, hotfixing) are compared with --all-families; a missing family is UNKNOWN, never PASS', () => {
  assert.ok(existsSync(tool), 'ruleset-compare.sh exists');
  const four = ['--branch', 'main', '--branch', 'kaal/engineering/x', '--branch', 'wire/x', '--branch', 'hotfix/x', '--all-families'];
  const files = { ...same, 'before/wire__x.json': base, 'after/wire__x.json': base, 'before/hotfix__x.json': base, 'after/hotfix__x.json': base };
  assert.equal(run(files, four).code, 0);
  assert.equal(run(same, [...both, '--all-families']).code, 2, 'wiring and hotfixing are not compared');
  const lost = run({ ...files, 'after/hotfix__x.json': base.filter((x) => x.type !== 'pull_request') }, four);
  assert.equal(lost.code, 1); assert.match(JSON.stringify(lost.out), /hotfix\/x/);
});
test('a required check covered only through an equivalence that is not demonstrated is UNKNOWN, never PASS; demonstrated it is PASS', () => {
  const old = [...base.slice(0, 3), rule('required_status_checks', 1, { strict_required_status_checks_policy: true, required_status_checks: [{ context: 'CodeQL (actions)' }] })];
  const nu = [...base.slice(0, 3), rule('required_status_checks', 2, { strict_required_status_checks_policy: true, required_status_checks: [{ context: 'check code (Actions) / analyze' }] })];
  const files = { 'before/main.json': old, 'after/main.json': nu, 'before/kaal__engineering__x.json': old, 'after/kaal__engineering__x.json': nu };
  const d = mkdtempSync(join(tmpdir(), 'chg68e-'));
  const eq = (demonstrated: boolean) => { const f = join(d, 'eq' + demonstrated + '.json'); writeFileSync(f, JSON.stringify({ equivalents: [{ old: 'CodeQL (actions)', new: 'check code (Actions) / analyze', demonstrated, how: 'x' }] })); return f; };
  assert.equal(run(files, both).code, 1, 'without an equivalence the old check has no counterpart');
  assert.equal(run(files, [...both, '--equivalence', eq(false)]).code, 2);
  assert.equal(run(files, [...both, '--equivalence', eq(true)]).code, 0);
});
test('the comparator writes nothing: the folders it reads are unchanged', () => {
  const d = mkdtempSync(join(tmpdir(), 'chg68r-'));
  for (const [k, v] of Object.entries(same)) { mkdirSync(join(d, k, '..'), { recursive: true }); writeFileSync(join(d, k), JSON.stringify(v)); }
  const seen = () => [readdirSync(join(d, 'before')).sort().join(), readdirSync(join(d, 'after')).sort().join(), readdirSync(d).sort().join()].join('|');
  const was = seen();
  spawnSync('bash', [tool, join(d, 'before'), join(d, 'after'), ...both], { encoding: 'utf8' });
  assert.equal(seen(), was);
});
test('a required check is the same only with the same source: a different or missing integration_id after is a gap (isolated)', () => {
  const chk = (id?: number) => rule('required_status_checks', 1, { strict_required_status_checks_policy: true, required_status_checks: [{ context: 'route', ...(id ? { integration_id: id } : {}) }] });
  const mk = (b: any, a: any) => ({ 'before/main.json': [...base.slice(0, 3), b], 'after/main.json': [...base.slice(0, 3), a], 'before/kaal__engineering__x.json': base, 'after/kaal__engineering__x.json': base });
  assert.equal(run(mk(chk(15368), chk(15368)), both).code, 0, 'the same source is covered');
  const other = run(mk(chk(15368), chk(99)), both);
  assert.equal(other.code, 1); assert.match(JSON.stringify(other.out), /integration_id/);
  const none = run(mk(chk(15368), chk()), both);
  assert.equal(none.code, 1); assert.match(JSON.stringify(none.out), /integration_id/);
});
test('bypass parity is established from the exports of the supplying rulesets: an added bypass actor is a gap, no export is UNKNOWN, equal is PASS (isolated)', () => {
  const ex = (actors: unknown[]) => ({ bypass_actors: actors });
  const actor = { actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' };
  const withEx = (b: unknown[], a: unknown[]) => ({ ...same, 'before/rulesets/1.json': ex(b), 'after/rulesets/1.json': ex(a) });
  const args = [...both, '--require-bypass-evidence'];
  assert.equal(run(withEx([], []), args).code, 0);
  assert.equal(run(withEx([actor], []), args).code, 0, 'fewer bypass actors protect at least as well');
  const added = run(withEx([], [actor]), args);
  assert.equal(added.code, 1); assert.match(JSON.stringify(added.out), /bypass/);
  assert.equal(run(same, args).code, 2, 'without the exports the evidence is unavailable: UNKNOWN, never PASS');
  assert.equal(run(same, both).code, 0, 'without the flag the answer is compared as before');
});
test('an overlap of two rulesets requiring the same context from different sources keeps both obligations: dropping one source is never PASS, in any order (isolated)', () => {
  const chk = (id: number, rs: number) => rule('required_status_checks', rs, { strict_required_status_checks_policy: true, required_status_checks: [{ context: 'route', integration_id: id }] });
  const a = chk(15368, 1), b = chk(99, 2);
  const mk = (before: any[], after: any[]) => ({ 'before/main.json': [...base.slice(0, 3), ...before], 'after/main.json': [...base.slice(0, 3), ...after], 'before/kaal__engineering__x.json': base, 'after/kaal__engineering__x.json': base });
  for (const before of [[a, b], [b, a]]) {
    const dropped = run(mk(before, [a]), both);
    assert.equal(dropped.code, 1, 'one source dropped'); assert.match(JSON.stringify(dropped.out), /integration_id|counterpart/);
    const droppedOther = run(mk(before, [b]), both);
    assert.equal(droppedOther.code, 1, 'the other source dropped');
    for (const after of [[a, b], [b, a]]) assert.equal(run(mk(before, after), both).code, 0, 'both kept, any order');
  }
});
