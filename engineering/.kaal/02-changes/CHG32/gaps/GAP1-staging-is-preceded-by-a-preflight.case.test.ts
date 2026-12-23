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

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
  // CHG77: the region now holds the stage-inputs block, which TC783, TC786 and TC789 judge; this Case judges Ship's call, so the block is replaced by the arguments it would build.
  const withoutInputs = (s: string) => { const a = s.indexOf('# stage-inputs-begin'), b = s.indexOf('# stage-inputs-end'); assert.ok(a >= 0 && b > a, 'the stage-inputs block is found'); return s.slice(0, a) + 'SHIP_ARGS=(--repository packages/kaal-x --remote https://github.com/Kai-Hacks-AI/KAAL.git --tag-protection obs.json)\n' + s.slice(s.indexOf('\n', b) + 1); };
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

// The stage block is Ship's call (CHG30, amendment 2 of this Change). The stub stands in for PACKAGES at the place packages-tool.sh reaches it: it records what it is called with, writes the Ship receipt it is told to, and answers a canned result and exit code.
const stage = (o: { exit: number; outcome: string; receipt?: object }) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg32-s-'));
  const wf = join(dir, '.github/scripts'); mkdirSync(wf, { recursive: true });
  writeFileSync(join(wf, 'packages-tool.sh'), readFileSync(new URL('../../../../13-source/github/scripts/packages-tool.sh', import.meta.url)));
  const scripts = join(dir, 'root/packages/kaal-packages/13-source/skills/kaal-packages/scripts'); mkdirSync(scripts, { recursive: true });
  writeFileSync(join(scripts, 'kaal-packages.ts'), [
    "import { appendFileSync, writeFileSync } from 'node:fs';",
    "const a = process.argv.slice(2);",
    "appendFileSync(process.env.PK_LOG, JSON.stringify(a) + '\\n');",
    "if (process.env.PK_RECEIPT) writeFileSync(a[a.indexOf('--receipt') + 1], process.env.PK_RECEIPT);",
    "console.log(JSON.stringify({ tool: 'kaal-packages', execution: 'COMPLETED', outcome: process.env.PK_OUTCOME, detail: { report: process.env.PK_OUTCOME } }));",
    "process.exit(Number(process.env.PK_EXIT));",
  ].join('\n'));
  for (const d of ['kaal-publishing-handoff', 'kaal-publishing-release']) mkdirSync(join(dir, d));
  writeFileSync(join(dir, 'kaal-publishing-handoff/pack.json'), JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.1', tarballIntegrity: 'sha512-A' }));
  for (const f of ['authorization', 'policy', 'protection']) writeFileSync(join(dir, `kaal-publishing-handoff/${f}.json`), '{}');
  const r = spawnSync('bash', ['-e', '-c', withoutInputs(cut('# stage-begin', '# stage-end'))], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', KAAL_REPO_ROOT: join(dir, 'root'), PK_LOG: join(dir, 'pk.log'), PK_EXIT: String(o.exit), PK_OUTCOME: o.outcome, ...(o.receipt ? { PK_RECEIPT: JSON.stringify(o.receipt) } : {}), RUNNER_TEMP: dir, PACK_JSON: join(dir, 'kaal-publishing-handoff/pack.json'), HANDOFF: 'kaal-publishing-handoff', RELEASE_OUT: 'kaal-publishing-release', REGISTRY: 'https://registry.npmjs.org/', DIST_TAG: 'next', GITHUB_RUN_ID: '777', GITHUB_SHA: 'b'.repeat(40), GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'sum') } });
  let stageJson: any; try { stageJson = JSON.parse(readFileSync(join(dir, 'kaal-publishing-release/stage.json'), 'utf8')); } catch { /* none */ }
  const calls = readFileSync(join(dir, 'pk.log'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  return { status: r.status, stageJson, calls, out: r.stderr + r.stdout };
};

test('GAP1: staging is Ship\'s call; npm\'s output is kept in stage.json for an acceptance, and a refusal is FAIL with the raw output and no other way to publish', () => {
  const ok = stage({ exit: 0, outcome: 'PASS', receipt: { npm: { outcome: 'PASS', exitCode: 0, stdout: 'staged with id 0000', stderr: '' } } });
  assert.equal(ok.status, 0, ok.out); assert.match(ok.stageJson.npmOutput, /staged with id/); assert.equal(ok.stageJson.stageRun, '777'); assert.equal(ok.stageJson.dispatchedRevision, 'b'.repeat(40));
  assert.equal(ok.calls.length, 1, 'one call'); assert.equal(ok.calls[0][0], 'ship'); assert.ok(ok.calls[0].includes('--registry') && ok.calls[0].includes('--receipt'), 'to the registry, with a receipt');
  const refused = stage({ exit: 1, outcome: 'FAIL', receipt: { npm: { outcome: 'FAIL', exitCode: 1, stdout: '', stderr: 'npm error 403 trusted publisher mismatch' } } });
  assert.notEqual(refused.status, 0, 'a refusal fails the step');
  assert.match(refused.stageJson.npmOutput, /403 trusted publisher mismatch/, 'the raw output is kept');
  assert.equal(refused.calls.length, 1, 'one Ship call, no other publish attempt');
  assert.doesNotMatch(JSON.stringify(refused.calls), /"publish"|dist-tag"?,"latest/);
});

test('GAP1: a staging that wrote no receipt has no stage.json and never counts as a pass', () => {
  const none = stage({ exit: 3, outcome: 'ERROR' });
  assert.notEqual(none.status, 0);
  assert.equal(none.stageJson, undefined, 'no receipt, no stage.json');
});
