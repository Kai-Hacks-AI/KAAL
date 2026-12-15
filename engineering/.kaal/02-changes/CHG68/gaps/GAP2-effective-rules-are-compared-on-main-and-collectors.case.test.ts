/*---
id: TC745
guid: 2eaf5d78-e469-4c5d-b012-6d34e0d1fb8d
verifies: [c0afc3dd-ab01-4349-ac20-4a08444c0957]
---*/
// Change Test Case of CHG68: it dies with the Change. It runs the read-only comparator `ruleset-compare.sh` on fixtures of the answer of GET /rules/branches/<branch>, overlaps included.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const here = new URL('../', import.meta.url).pathname;
const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const load = (p: string) => (existsSync(join(here, p)) ? JSON.parse(readFileSync(join(here, p), 'utf8')) : null);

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
