/*---
id: TC49
guid: 5b9c2e71-0d4f-4a86-b3a1-7e6f8d2c0914
verifies: [a35d8f42-6e0c-4b7b-8d13-5f2c9e1b4a60]
---*/
// Change Case of CHG28: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const job = y;

test('GAP1: the workflow is named, manual only, and holds no secret', () => {
  assert.match(y, /^name: KAAL publishing$/m);
  assert.match(y, /^on:\n {2}workflow_dispatch:/m);
  assert.doesNotMatch(y.slice(0, y.indexOf('jobs:')), /pull_request|push:|schedule:|merge_group/, 'only a person starts it');
  assert.doesNotMatch(y, /NPM_TOKEN|NODE_AUTH_TOKEN|secrets\./, 'no long-lived registry token');
});

test('GAP1: only the staging job can write an identity token, and no GitHub environment is used', () => {
  assert.match(y.slice(0, y.indexOf('jobs:')), /permissions:\n {2}contents: read/);
  assert.doesNotMatch(y, /^\s+environment:/m, 'the Owner approves on npmjs, not in a GitHub environment');
  assert.equal((y.match(/id-token: write/g) ?? []).length, 1, 'one job holds id-token: write');
  assert.match(y, /workflow_dispatch:\n(?:.*\n)*?\s+mode:/, 'a stage and a confirm mode');
});

test('GAP1: stage mode runs Pick, Pack, Ship, then npm stage publish with provenance; it never publishes directly', () => {
  const at = (s: string) => { const i = job.indexOf(s); assert.ok(i >= 0, `${s} is in the job`); return i; };
  const order = [at('kaal-packages.mjs pick'), at('kaal-packages.mjs pack'), at('kaal-packages.mjs ship'), at('npm stage publish')];
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'pick, pack, ship, stage');
  assert.match(job, /npm stage publish "\$TARBALL" --provenance --tag "\$DIST_TAG"/, 'the verified tarball, with provenance and an explicit dist-tag');
  assert.doesNotMatch(y, /npm publish|npm dist-tag|--tag latest|stage approve/, 'no direct publish, no dist-tag change, no approval by the workflow');
});

test('GAP1: confirm mode reads the registry and compares it with the Pack receipt', () => {
  assert.match(y, /npm view/);
  assert.match(y, /dist\.integrity/);
});

test('GAP1: the two inline npm calls are marked as a stopgap for the HOSTS and PACKAGES layering', () => {
  const marked = (y.match(/# STOPGAP: HOSTS npmjs abstraction, PACKAGES Ship\/Confirm/g) ?? []).length;
  const calls = (y.match(/\bnpm (stage publish|view)\b/g) ?? []).length;
  assert.equal(calls, 2, 'only the stage and the registry read talk to npm');
  assert.equal(marked, 2, 'each of them carries the marker');
});

test('GAP1: the dist-tag comes from the consumer config, and a prerelease is never staged under latest', () => {
  assert.match(y, /prereleaseDistTag/, 'the prerelease dist-tag is read from the publishing config');
  assert.match(y, /-\S*.*latest|latest.*prerelease|prerelease.*latest/i, 'a prerelease version with the latest tag is refused');
});

test('GAP1: the rows have the fixed names of the workflow standard and prepare gates the others', () => {
  for (const name of ['prepare publishing', 'stage publishing', 'confirm publishing']) assert.ok(y.includes(`name: ${name}`), `row ${name}`);
  assert.doesNotMatch(y, /matrix:/, 'no matrix: a required row never takes its name from one');
  assert.match(y, /needs: \[?prepare/, 'stage and confirm wait for prepare');
});

const cut = (begin: string, end: string) => {
  const a = y.indexOf(begin), b = y.indexOf(end);
  assert.ok(a >= 0 && b > a, `${begin} block is found`);
  return y.slice(y.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
// A fake npm first on the PATH records every call: a refusal must happen before any of them.
const sandbox = () => {
  const dir = mkdtempSync(join(tmpdir(), 'chg28-'));
  mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'packages/kaal-x'), { recursive: true });
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  const run = (script: string, env: Record<string, string>) => {
    const r = spawnSync('bash', ['-e', '-c', script], { cwd: dir, encoding: 'utf8', env: { PATH: `${join(dir, 'bin')}:${process.env.PATH}`, NPM_LOG: join(dir, 'npm.log'), ...env } });
    let calls = ''; try { calls = readFileSync(join(dir, 'npm.log'), 'utf8'); } catch { /* never called */ }
    return { status: r.status, calls, out: r.stderr + r.stdout };
  };
  return { dir, run };
};

test('GAP1: staging is refused before any registry action unless it runs from main at the authorized revision', () => {
  const guard = cut('# guard-begin', '# guard-end');
  const { dir, run } = sandbox();
  writeFileSync(join(dir, 'auth.json'), JSON.stringify({ revision: 'a'.repeat(40), name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0' }));
  const good = { GITHUB_REF: 'refs/heads/main', GITHUB_SHA: 'a'.repeat(40), HEAD_REV: 'a'.repeat(40), AUTHORIZATION: 'auth.json', PACKAGE: 'packages/kaal-x' };
  assert.equal(run(guard, good).status, 0, 'the authorized dispatch passes the guard');
  for (const [why, bad] of [
    ['another ref', { GITHUB_REF: 'refs/heads/feature' }],
    ['a revision that differs from the authorization', { GITHUB_SHA: 'b'.repeat(40), HEAD_REV: 'b'.repeat(40) }],
    ['a checkout that is not the dispatched revision', { HEAD_REV: 'c'.repeat(40) }],
    ['a missing authorization', { AUTHORIZATION: 'none.json' }],
    ['a package outside packages/', { PACKAGE: '../etc' }],
  ] as const) {
    const r = run(guard, { ...good, ...bad });
    assert.notEqual(r.status, 0, `${why} is refused`);
    assert.equal(r.calls, '', `${why}: the registry was not touched`);
  }
});

test('GAP1: confirm is refused before the registry is read unless it holds the original staged receipt, bound to its run and to every authorized field', () => {
  const check = cut('# confirm-check-begin', '# confirm-check-end');
  const { dir, run } = sandbox();
  mkdirSync(join(dir, 'staged'));
  const fields = { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', integrity: 'sha512-A', distTag: 'next', destination: 'ship-area', registry: 'https://registry.npmjs.org/', revision: 'a'.repeat(40) };
  const put = (receipt: object, authorization: object) => { writeFileSync(join(dir, 'staged/receipt.json'), JSON.stringify(receipt)); writeFileSync(join(dir, 'staged/authorization.json'), JSON.stringify(authorization)); };
  const env = { STAGED: 'staged', STAGE_RUN: '777', REGISTRY: 'https://registry.npmjs.org/' };
  put({ ...fields, stageRun: '777' }, fields);
  assert.equal(run(check, env).status, 0, 'the original receipt and authorization agree, from the run that was named');
  for (const field of Object.keys(fields)) {
    put({ ...fields, stageRun: '777' }, { ...fields, [field]: 'changed' });
    const r = run(check, env);
    assert.notEqual(r.status, 0, `a receipt that disagrees with its authorization on ${field} is refused`);
    assert.equal(r.calls, '');
  }
  put({ ...fields, stageRun: '778' }, fields);
  assert.notEqual(run(check, env).status, 0, 'a receipt of another staging run than the one named is refused');
  put({ ...fields, stageRun: '777' }, fields);
  assert.notEqual(run(check, { ...env, REGISTRY: 'https://example.invalid/' }).status, 0, 'a registry that publishing.json does not name is refused');
  const missing = run(check, { ...env, STAGED: 'nothing-here' });
  assert.notEqual(missing.status, 0, 'a missing staged artifact is refused');
  assert.equal(missing.calls, '');
});

test('GAP1: confirm does not require the current revision to be the authorized one, but still requires main', () => {
  const guard = cut('# guard-begin', '# guard-end');
  const { dir, run } = sandbox();
  writeFileSync(join(dir, 'auth.json'), JSON.stringify({ revision: 'a'.repeat(40) }));
  const later = { MODE: 'confirm', GITHUB_REF: 'refs/heads/main', GITHUB_SHA: 'b'.repeat(40), HEAD_REV: 'b'.repeat(40), AUTHORIZATION: 'auth.json', PACKAGE: 'packages/kaal-x' };
  assert.equal(run(guard, later).status, 0, 'main has moved on since the staging run: confirm is not refused for that');
  assert.notEqual(run(guard, { ...later, GITHUB_REF: 'refs/heads/feature' }).status, 0, 'but another ref is');
  assert.notEqual(run(guard, { ...later, MODE: 'stage' }).status, 0, 'and staging at a revision the authorization does not name still is');
});

test('GAP1: the protection evidence needs the release-tag coverage and the immutability rules, not only an active ruleset', () => {
  const block = cut('# protection-begin', '# protection-end');
  const { dir, run } = sandbox();
  const pattern = 'refs/tags/@kaihacksai/kaal-*@*';
  const good = { target: 'tag', enforcement: 'active', bypass_actors: [], conditions: { ref_name: { include: [pattern], exclude: [] } }, rules: [{ type: 'update' }, { type: 'deletion' }, { type: 'non_fast_forward' }] };
  const env = { RELEASE_TAG_PATTERN: pattern, RULESET_FILE: 'ruleset.json' };
  const put = (r: object) => writeFileSync(join(dir, 'ruleset.json'), JSON.stringify(r));
  put(good);
  assert.equal(run(block, env).status, 0, 'a ruleset that covers the pattern and is immutable is evidence');
  for (const [why, bad] of [
    ['an inactive ruleset', { ...good, enforcement: 'disabled' }],
    ['a branch ruleset', { ...good, target: 'branch' }],
    ['a bypass actor', { ...good, bypass_actors: [{ actor_id: 1 }] }],
    ['an exclusion', { ...good, conditions: { ref_name: { include: [pattern], exclude: ['refs/tags/@kaihacksai/kaal-x@*'] } } }],
    ['a pattern that does not cover the release tags', { ...good, conditions: { ref_name: { include: ['refs/tags/v*'], exclude: [] } } }],
    ['no update rule', { ...good, rules: [{ type: 'deletion' }, { type: 'non_fast_forward' }] }],
    ['no deletion rule', { ...good, rules: [{ type: 'update' }, { type: 'non_fast_forward' }] }],
    ['no non_fast_forward rule', { ...good, rules: [{ type: 'update' }, { type: 'deletion' }] }],
  ] as const) { put(bad); assert.notEqual(run(block, env).status, 0, `${why} is not evidence`); }
  assert.notEqual(run(block, { ...env, RULESET_FILE: 'none.json' }).status, 0, 'an unreadable ruleset is not evidence');
});
