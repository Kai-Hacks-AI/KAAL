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

const registry = { exists: true, versions: ['0.0.0-stage', '0.0.1-rc.0'], distTags: { latest: '0.0.1-rc.0', next: '0.0.1-rc.0' }, registry: 'https://registry.npmjs.org/', stagedVersions: [] as string[] | null };
const publisher = { repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', environment: '', allowPublish: false, allowDistTag: false };
const authorization = { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.1', distTag: 'next', registry: 'https://registry.npmjs.org/' };

// A fake npm records every call: the preflight interprets files it is given and starts nothing.
const preflight = (o: { registry?: unknown; publisher?: unknown; authorization?: unknown } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg32-')); mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: 'https://registry.npmjs.org/', prereleaseDistTag: 'next', github: { repository: 'Kai-Hacks-AI/KAAL' } }));
  const put = (f: string, v: unknown) => { if (v !== undefined) writeFileSync(join(dir, f), JSON.stringify(v)); };
  put('authorization.json', 'authorization' in o ? o.authorization : authorization);
  put('registry.json', 'registry' in o ? o.registry : registry);
  put('publisher.json', 'publisher' in o ? o.publisher : publisher);
  const r = spawnSync('bash', ['-e', '-c', cut('# preflight-begin', '# preflight-end')], { cwd: dir, encoding: 'utf8', env: { PATH: join(dir, 'bin') + ':' + process.env.PATH, NPM_LOG: join(dir, 'npm.log'), GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'sum'), MODE: 'stage', AUTHORIZATION: 'authorization.json', REGISTRY_OBSERVATION: 'registry.json', PUBLISHER_OBSERVATION: 'publisher.json', GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL' } });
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

test('GAP1: with every fact observed and matching, each fact is PASS and the step passes', () => {
  const r = preflight();
  assert.equal(r.status, 0, r.out);
  for (const f of ['packageExists', 'versionAvailable', 'registryAndDistTag', 'trustedPublisher']) assert.equal(outcome(r, f), 'PASS', f);
});

test('GAP1: a fact that is FAIL blocks staging, and the registry is not touched by the preflight', () => {
  for (const [why, fact, o] of [
    ['the package does not exist', 'packageExists', { registry: { ...registry, exists: false, versions: [] } }],
    ['the version is already published', 'versionAvailable', { registry: { ...registry, versions: ['0.0.1-rc.1'] } }],
    ['another registry', 'registryAndDistTag', { registry: { ...registry, registry: 'https://example.invalid/' } }],
    ['a prerelease under latest', 'registryAndDistTag', { authorization: { ...authorization, distTag: 'latest' } }],
    ['another workflow', 'trustedPublisher', { publisher: { ...publisher, workflow: 'other.yml' } }],
    ['an environment set', 'trustedPublisher', { publisher: { ...publisher, environment: 'release' } }],
    ['a publisher that may publish', 'trustedPublisher', { publisher: { ...publisher, allowPublish: true } }],
    ['a publisher that may change dist-tags', 'trustedPublisher', { publisher: { ...publisher, allowDistTag: true } }],
  ] as const) {
    const r = preflight(o);
    assert.notEqual(r.status, 0, why + ' blocks');
    assert.equal(outcome(r, fact), 'FAIL', why + ' is FAIL for ' + fact);
    assert.equal(r.calls, '', why + ': nothing touched the registry');
  }
});

test('GAP1: a missing or inconclusive observation is UNKNOWN and blocks; a declaration is never the observation', () => {
  const none = preflight({ publisher: undefined });
  assert.notEqual(none.status, 0); assert.equal(outcome(none, 'trustedPublisher'), 'UNKNOWN', 'no publisher observation');
  const declared = preflight({ publisher: undefined, authorization: { ...authorization, trustedPublisher: { repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml' } } });
  assert.notEqual(declared.status, 0); assert.equal(outcome(declared, 'trustedPublisher'), 'UNKNOWN', 'the Owner declaration does not verify the configuration');
  assert.ok(declared.facts?.trustedPublisher?.declared, 'the declaration is recorded beside it');
  assert.equal(outcome(preflight({ registry: undefined }), 'packageExists'), 'UNKNOWN', 'no registry observation');
  const staged = preflight({ registry: { ...registry, stagedVersions: null } });
  assert.notEqual(staged.status, 0); assert.equal(outcome(staged, 'versionAvailable'), 'UNKNOWN', 'staged versions that cannot be seen leave availability unknown');
});
