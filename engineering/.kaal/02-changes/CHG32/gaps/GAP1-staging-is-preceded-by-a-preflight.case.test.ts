/*---
id: TC604
guid: c1a31282-f180-481a-ba0b-a54aa3d65879
verifies: [f63de767-b04b-4d61-abaa-2b6ad562d4a1]
---*/
// Change Case of CHG32: it dies with the Change. It runs the preflight block of the workflow on canned observations.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const cut = (begin: string, end: string) => {
  const a = y.indexOf(begin), b = y.indexOf(end);
  assert.ok(a >= 0 && b > a, begin + ' block is found');
  return y.slice(y.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};

const registry = { exists: true, versions: ['0.0.0-stage', '0.0.1-rc.0'], distTags: { latest: '0.0.1-rc.0', next: '0.0.1-rc.0' }, registry: 'https://registry.npmjs.org/', stagedVersions: undefined as unknown };
const authorization = { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.1', distTag: 'next', registry: 'https://registry.npmjs.org/' };

// A fake npm records every call: the preflight interprets files it is given and starts nothing.
const preflight = (o: { registry?: unknown; authorization?: unknown; actor?: string } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg32-')); mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: 'https://registry.npmjs.org/', prereleaseDistTag: 'next', github: { repository: 'Kai-Hacks-AI/KAAL' } }));
  const put = (f: string, v: unknown) => { if (v !== undefined) writeFileSync(join(dir, f), JSON.stringify(v)); };
  put('authorization.json', 'authorization' in o ? o.authorization : authorization);
  put('registry.json', 'registry' in o ? o.registry : registry);
  const r = spawnSync('bash', ['-e', '-c', cut('# preflight-begin', '# preflight-end')], { cwd: dir, encoding: 'utf8', env: { PATH: join(dir, 'bin') + ':' + process.env.PATH, NPM_LOG: join(dir, 'npm.log'), GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'sum'), MODE: 'stage', AUTHORIZATION: 'authorization.json', REGISTRY_OBSERVATION: 'registry.json', GITHUB_ACTOR: 'actor' in o ? (o.actor as string) : 'kai', GUARD_PASSED: '1', GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL' } });
  let facts: any; try { facts = JSON.parse(readFileSync(join(dir, 'facts.json'), 'utf8')); } catch { /* none written */ }
  let calls = ''; try { calls = readFileSync(join(dir, 'npm.log'), 'utf8'); } catch { /* never called */ }
  return { status: r.status, facts, calls, out: r.stderr + r.stdout };
};
const outcome = (r: ReturnType<typeof preflight>, fact: string) => r.facts?.[fact]?.outcome;

test('GAP1: the workflow has a preflight before Pick, in prepare, and it runs in stage mode', () => {
  const a = y.indexOf('# preflight-begin'), pick = y.indexOf('packages-tool.sh pick') >= 0 ? y.indexOf('packages-tool.sh pick') : y.indexOf('kaal-packages.mjs pick');
  assert.ok(a >= 0, 'the preflight block exists');
  assert.ok(a < pick, 'it runs before Pick');
});

test('GAP1: with every public fact observed and matching, the gating facts are PASS, and the trusted publisher is recorded as established at stage, never PASS', () => {
  const r = preflight();
  assert.equal(r.status, 0, r.out);
  for (const f of ['packageExists', 'versionNotPublished', 'registryAndDistTag', 'workflowOperational']) assert.equal(outcome(r, f), 'PASS', f);
  assert.equal(outcome(r, 'trustedPublisher'), 'AT_STAGE', 'it is not verified here');
  assert.notEqual(outcome(r, 'trustedPublisher'), 'PASS');
});

test('GAP1: an Owner declaration of the trusted publisher is recorded beside the fact and never turns it into PASS', () => {
  const r = preflight({ authorization: { ...authorization, trustedPublisher: { repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml' } } });
  assert.equal(r.status, 0, r.out);
  assert.equal(outcome(r, 'trustedPublisher'), 'AT_STAGE');
  assert.ok(r.facts?.trustedPublisher?.declared, 'the declaration is recorded');
});

test('GAP1: a gating fact that is FAIL blocks staging, and the registry is not touched by the preflight', () => {
  for (const [why, fact, o] of [
    ['the package does not exist and no first publication is declared', 'packageExists', { registry: { ...registry, exists: false, versions: [] } }],
    ['the version is already published', 'versionNotPublished', { registry: { ...registry, versions: ['0.0.1-rc.1'] } }],
    ['another registry', 'registryAndDistTag', { registry: { ...registry, registry: 'https://example.invalid/' } }],
    ['a prerelease under latest', 'registryAndDistTag', { authorization: { ...authorization, distTag: 'latest' } }],
  ] as const) {
    const r = preflight(o);
    assert.notEqual(r.status, 0, why + ' blocks');
    assert.equal(outcome(r, fact), 'FAIL', why + ' is FAIL for ' + fact);
    assert.equal(r.calls, '', why + ': nothing touched the registry');
  }
});

test('GAP1: a package that does not exist is FAIL even when the Owner declares a first publication: that is the manual route, not this workflow', () => {
  const r = preflight({ registry: { ...registry, exists: false, versions: [] }, authorization: { ...authorization, firstPublication: true } });
  assert.notEqual(r.status, 0);
  assert.equal(outcome(r, 'packageExists'), 'FAIL');
});

test('GAP1: staged versions are not observable and never gate: whatever the observation says about them, availability rests on what is published', () => {
  for (const staged of [undefined, null, ['0.0.1-rc.1']]) {
    const r = preflight({ registry: { ...registry, stagedVersions: staged } });
    assert.equal(r.status, 0, 'staged ' + JSON.stringify(staged) + ': ' + r.out);
    assert.equal(outcome(r, 'versionNotPublished'), 'PASS');
  }
});

test('GAP1: a missing or inconclusive observation is UNKNOWN and blocks', () => {
  assert.equal(outcome(preflight({ registry: undefined }), 'packageExists'), 'UNKNOWN', 'no registry observation');
  const noActor = preflight({ actor: '' });
  assert.notEqual(noActor.status, 0); assert.equal(outcome(noActor, 'workflowOperational'), 'UNKNOWN', 'no dispatch actor recorded');
});

// The stage step keeps npm's raw output whether npmjs accepts or refuses, and a refusal is FAIL with no fallback.
const stage = (npmExit: number, npmOut: string) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg32-s-')); mkdirSync(join(dir, 'bin'));
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\necho "' + npmOut + '"\nexit ' + npmExit + '\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  const r = spawnSync('bash', ['-e', '-c', cut('# stage-begin', '# stage-end')], { cwd: dir, encoding: 'utf8', env: { PATH: join(dir, 'bin') + ':' + process.env.PATH, NPM_LOG: join(dir, 'npm.log'), TARBALL: 'x.tgz', DIST_TAG: 'next', GITHUB_RUN_ID: '777', GITHUB_SHA: 'b'.repeat(40), GITHUB_STEP_SUMMARY: join(dir, 'sum') } });
  let stageJson: any; try { stageJson = JSON.parse(readFileSync(join(dir, 'stage.json'), 'utf8')); } catch { /* none */ }
  return { status: r.status, stageJson, calls: readFileSync(join(dir, 'npm.log'), 'utf8') };
};

test('GAP1: staging keeps npm output in stage.json; a refusal is FAIL with the raw output and tries no other way to publish', () => {
  const ok = stage(0, 'staged');
  assert.equal(ok.status, 0); assert.match(ok.stageJson.npmOutput, /staged/); assert.equal(ok.stageJson.stageRun, '777');
  const refused = stage(1, 'npm error 403 trusted publisher mismatch');
  assert.notEqual(refused.status, 0, 'a refusal fails the step');
  assert.match(refused.stageJson.npmOutput, /403 trusted publisher mismatch/, 'the raw output is kept');
  assert.equal(refused.calls.trim().split('\n').length, 1, 'one stage call, no other publish attempt');
  assert.doesNotMatch(refused.calls, /^publish|dist-tag/m);
});
