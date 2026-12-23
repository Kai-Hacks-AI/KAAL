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

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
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

test('GAP1: stage mode runs Pick, Pack, then Ship to the registry with a receipt and provenance; it never publishes directly', () => {
  const at = (s: string) => { const i = job.indexOf(s); assert.ok(i >= 0, `${s} is in the job`); return i; };
  const order = [at('packages-tool.sh pick'), at('packages-tool.sh pack'), at('packages-tool.sh ship')];
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'pick, pack, ship');
  assert.match(job, /packages-tool\.sh ship [^\n]*--registry "\$REGISTRY"[^\n]*--receipt kaal-publishing-release\/receipt\.json/, 'Ship stages on the registry and writes the Ship receipt');
  assert.match(job, /NPM_CONFIG_PROVENANCE=true/, 'provenance is asked for through the environment HOSTS passes on to npm');
  assert.doesNotMatch(y, /npm publish|npm stage|npm dist-tag|--tag latest|stage approve/, 'no direct publish, no inline staging, no dist-tag change, no approval by the workflow');
});

test('GAP1: confirm mode runs PACKAGES\' Confirm on the Ship receipt and reads the registry for the release policy', () => {
  assert.match(y, /packages-tool\.sh"? confirm|\"\$packages_sh\" confirm/);
  assert.match(y, /npm view/);
});

test('GAP1: the two inline npm calls are reads, marked as a stopgap for the HOSTS and PACKAGES layering', () => {
  const marked = (y.match(/# STOPGAP: HOSTS npmjs abstraction, PACKAGES Ship\/Confirm/g) ?? []).length;
  const calls = (y.match(/\bnpm (stage publish|view)\b/g) ?? []).length;
  assert.equal(calls, 2, 'only the version read and the version-list read talk to npm');
  assert.equal((y.match(/\bnpm view\b/g) ?? []).length, 2, 'and both are reads');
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

test('GAP1: staging is refused before any registry action unless it runs from main at a revision that descends from the authorized source revision', () => {
  const guard = cut('# guard-begin', '# guard-end');
  const { dir, run } = sandbox();
  const git = (...a: string[]) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  git('init', '-q', '-b', 'main');
  writeFileSync(join(dir, 'packages/kaal-x/package.json'), '{}');
  git('add', '-A'); git('commit', '-q', '-m', 'source');
  const source = git('rev-parse', 'HEAD');
  writeFileSync(join(dir, 'auth.json'), JSON.stringify({ sourceRevision: source, name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0' }));
  git('add', '-A'); git('commit', '-q', '-m', 'authorization');
  const head = git('rev-parse', 'HEAD');
  const good = { GITHUB_REF: 'refs/heads/main', GITHUB_SHA: head, HEAD_REV: head, AUTHORIZATION: 'auth.json', PACKAGE: 'packages/kaal-x' };
  assert.equal(run(guard, good).status, 0, 'the authorized dispatch passes the guard');
  for (const [why, bad] of [
    ['another ref', { GITHUB_REF: 'refs/heads/feature' }],
    ['a checkout that is not the dispatched revision', { HEAD_REV: 'c'.repeat(40) }],
    ['a missing authorization', { AUTHORIZATION: 'none.json' }],
    ['a package outside packages/', { PACKAGE: '../etc' }],
  ] as const) {
    const r = run(guard, { ...good, ...bad });
    assert.notEqual(r.status, 0, `${why} is refused`);
    assert.equal(r.calls, '', `${why}: the registry was not touched`);
  }
});

test('GAP1: confirm is refused before the registry is read unless it holds the original Ship receipt, stage.json and authorization, bound to its staging run, the registry and the dist-tag (the rest is PACKAGES\' Confirm)', () => {
  const check = cut('# confirm-check-begin', '# confirm-check-end');
  const { dir, run } = sandbox();
  mkdirSync(join(dir, 'staged'));
  const auth = { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', integrity: 'sha512-A', distTag: 'next', registry: 'https://registry.npmjs.org/', sourceRevision: 'a'.repeat(40) };
  // The Ship receipt of PACKAGES (CHG30 item 2). The stage run is in stage.json, never in the receipt.
  const shipReceipt = { name: auth.name, version: auth.version, tarball: 'x.tgz', tarballIntegrity: auth.integrity, identity: { version: 1, digest: 'sha512-B' }, registry: auth.registry, distTag: auth.distTag, authorization: { digest: 'sha512-C', sourceRevision: auth.sourceRevision, firstPublication: false }, npm: { outcome: 'staged', npmVersion: '11.15.0', exitCode: 0 } };
  const put = (receipt: object, authorization: object, stage: object = { stageRun: '777', dispatchedRevision: 'b'.repeat(40) }) => { writeFileSync(join(dir, 'staged/receipt.json'), JSON.stringify(receipt)); writeFileSync(join(dir, 'staged/authorization.json'), JSON.stringify(authorization)); writeFileSync(join(dir, 'staged/stage.json'), JSON.stringify(stage)); };
  const env = { STAGED: 'staged', STAGE_RUN: '777', REGISTRY: 'https://registry.npmjs.org/' };
  put(shipReceipt, auth);
  assert.equal(run(check, env).status, 0, 'the original receipt, authorization and stage.json agree, from the run that was named');
  put(shipReceipt, { ...auth, distTag: 'latest' });
  const tag = run(check, env);
  assert.notEqual(tag.status, 0, 'a receipt and an authorization that name another dist-tag are refused');
  assert.equal(tag.calls, '');
  put(shipReceipt, auth, { stageRun: '778', dispatchedRevision: 'b'.repeat(40) });
  assert.notEqual(run(check, env).status, 0, 'a receipt of another staging run than the one named is refused');
  put(shipReceipt, auth);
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
  // CHG77 retired the second ruleset read: the same policy is now judged by the one read of the tag-protection block (a fake curl serves the rulesets).
  const block = cut('# tag-protection-begin', '# tag-protection-end');
  const { dir, run } = sandbox();
  const pattern = 'refs/tags/@kaihacksai/kaal-*@*';
  const good = { id: 77, target: 'tag', enforcement: 'active', bypass_actors: [], conditions: { ref_name: { include: [pattern], exclude: [] } }, rules: [{ type: 'update' }, { type: 'deletion' }, { type: 'non_fast_forward' }] };
  mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: pattern } }));
  writeFileSync(join(dir, 'packages/kaal-x/package.json'), JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.1' }));
  writeFileSync(join(dir, 'bin/curl'), [
    '#!/usr/bin/env bash',
    'url="${@: -1}"',
    'node -e \'const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const m=process.argv[2].match(/rulesets\\/(\\d+)$/);if(s===null)process.exit(22);process.stdout.write(JSON.stringify(m?s.find(x=>String(x.id)===m[1]):s.map(x=>({id:x.id,...(x._list||{target:x.target,enforcement:x.enforcement})}))))\' "$(dirname "$0")/../served.json" "$url"',
  ].join('\n') + '\n'); chmodSync(join(dir, 'bin/curl'), 0o755);
  const env = { PACKAGE: 'packages/kaal-x', GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', RUNNER_TEMP: dir, GITHUB_STEP_SUMMARY: join(dir, 'sum') };
  const script = `record=https://github.com/Kai-Hacks-AI/KAAL.git; ${block}`;
  const put = (served: unknown) => writeFileSync(join(dir, 'served.json'), JSON.stringify(served));
  put([good]);
  assert.equal(run(script, env).status, 0, 'a ruleset that covers the pattern and is immutable is evidence');
  for (const [why, bad] of [
    ['an inactive ruleset', { ...good, enforcement: 'disabled' }],
    ['a branch ruleset', { ...good, target: 'branch' }],
    ['a bypass actor', { ...good, bypass_actors: [{ actor_id: 1 }] }],
    ['an exclusion', { ...good, conditions: { ref_name: { include: [pattern], exclude: ['refs/tags/@kaihacksai/kaal-x@*'] } } }],
    ['a pattern that does not cover the release tags', { ...good, conditions: { ref_name: { include: ['refs/tags/v*'], exclude: [] } } }],
    ['a ruleset listed as active but read as disabled', { ...good, enforcement: 'disabled', _list: { target: 'tag', enforcement: 'active' } }],
    ['a ruleset listed as a tag ruleset but read as a branch ruleset', { ...good, target: 'branch', _list: { target: 'tag', enforcement: 'active' } }],
    ['no update rule', { ...good, rules: [{ type: 'deletion' }, { type: 'non_fast_forward' }] }],
    ['no deletion rule', { ...good, rules: [{ type: 'update' }, { type: 'non_fast_forward' }] }],
    ['no non_fast_forward rule', { ...good, rules: [{ type: 'update' }, { type: 'deletion' }] }],
  ] as const) { put([bad]); assert.notEqual(run(script, env).status, 0, `${why} is not evidence`); }
  put(null);
  assert.notEqual(run(script, env).status, 0, 'unreadable rulesets are not evidence');
});
