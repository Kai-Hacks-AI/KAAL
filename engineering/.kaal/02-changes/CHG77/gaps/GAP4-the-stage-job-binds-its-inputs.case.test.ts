/*---
id: TC786
guid: 8e4c75c3-8c18-48c4-ba34-76aa18774cc3
verifies: [d486288c-e5b9-4a2e-9e93-98d721ca2772]
---*/
// Change Test Case of CHG77: it dies with the Change. The real handoff, end to end: the observation block, the protection.json block and the stage-inputs block of the workflow
// run in a real repository with the package at packages/kaal-x (as on main), and the arguments they build are given to PACKAGES' own Ship, with only npm doubled.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { ship } from '../../../../../packages/kaal-packages/13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, packedPackage, shipArgs } from '../../../../../packages/kaal-packages/03-changes/CHG39/gaps/release.fixture.ts';
import { block, cleanEnv } from './workflow.fixture.ts';

const URL_OF_RECORD = 'https://github.com/Kai-Hacks-AI/KAAL.git';
const PATTERN = 'refs/tags/pick-pack-fixture@*'; // the fixture package's own tags
const rulesetFor = () => ({ id: 28836930, target: 'tag', enforcement: 'active', bypass_actors: [], conditions: { ref_name: { include: [PATTERN], exclude: [] } }, rules: [{ type: 'update' }, { type: 'deletion' }, { type: 'non_fast_forward' }] });

// The handoff as the workflow builds it, in the repository root of the fixture: prepare writes the observation and derives protection.json, stage builds the arguments.
function handoff(r: any, work: string, mutate: (root: string) => void = () => {}, stagePackage = 'packages/kaal-x') {
  const root = r.root; const pkg = 'packages/kaal-x';
  mkdirSync(join(root, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(root, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: 'http://127.0.0.1:9', github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: PATTERN } }));
  mkdirSync(join(root, 'bin'), { recursive: true }); writeFileSync(join(root, 'served.json'), JSON.stringify([rulesetFor()]));
  copyFileSync(new URL('./fake-curl.sh', import.meta.url), join(root, 'bin/curl')); chmodSync(join(root, 'bin/curl'), 0o755);
  const tmp = join(work, 'runner-temp'); mkdirSync(tmp, { recursive: true });
  const env = cleanEnv({ PATH: `${join(root, 'bin')}:${process.env.PATH}`, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', RUNNER_TEMP: tmp, GITHUB_STEP_SUMMARY: join(tmp, 'sum'), PACKAGE: pkg, HANDOFF: 'kaal-publishing-handoff', REGISTRY: 'http://127.0.0.1:9' });
  const sh = (script: string) => spawnSync('bash', ['-c', script], { cwd: root, env, encoding: 'utf8' });
  const prepare = sh(`record=${URL_OF_RECORD}; ${block('tag-protection')}`);
  assert.equal(prepare.status, 0, 'prepare observes the protected tag: ' + prepare.stderr);
  mkdirSync(join(root, 'kaal-publishing-handoff'), { recursive: true });
  copyFileSync(r.receiptFile, join(root, 'kaal-publishing-handoff/pack.json'));
  const derived = sh(`set -e; ${block('protection-json')}`);
  assert.equal(derived.status, 0, 'prepare derives protection.json: ' + derived.stderr);
  mutate(root);
  const stage = sh(`PACKAGE=${stagePackage}; ${block('stage-inputs')}\nprintf '%s\\0' "${'$'}{SHIP_ARGS[@]}"`);
  const args = stage.status === 0 ? stage.stdout.split('\0').slice(0, -1).map((a, i, all) => (all[i - 1] === '--repository' || all[i - 1] === '--tag-protection') ? resolve(root, a) : a) : null;
  return { stage, args };
}

const withRecordRewritten = (r: any) => { const was = { ...process.env }; process.env.GIT_CONFIG_COUNT = '1'; process.env.GIT_CONFIG_KEY_0 = `url.${r.record}.insteadOf`; process.env.GIT_CONFIG_VALUE_0 = URL_OF_RECORD; return () => { for (const k of ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0']) delete process.env[k]; Object.assign(process.env, was); }; };
const rest = (p: any, r: any) => shipArgs(p.work, r, { repository: null, remote: null, tagProtection: null });
const useProtection = (p: any, root: string, args: string[]) => args.map((a, i, all) => all[i - 1] === '--protection' ? join(root, 'kaal-publishing-handoff/protection.json') : all[i - 1] === '--policy' ? join(root, 'kaal-publishing-handoff/policy.json') : a);

test('GAP4: with the intended inputs the arguments the workflow builds are usable: PACKAGES\' own Ship stages once', async context => {
  const p = packedPackage(context); const r = p.release({ layout: 'monorepo' }); const undo = withRecordRewritten(r); context.after(undo);
  const { stage, args } = handoff(r, p.work);
  assert.equal(stage.status, 0, stage.stderr); assert.ok(args, 'the block built the arguments');
  const npm = fakeNpm(p.work);
  const done = await ship(r.receiptFile, [...useProtection(p, r.root, rest(p, r)), ...args!], { npm: npm.npm });
  assert.equal(done.outcome, 'PASS', JSON.stringify(done.detail ?? {}));
  assert.equal(npm.calls().length, 1, 'npm is asked once');
});

test('GAP4: a missing observation, another repository of record, another package folder or no history each stop the block, and Ship is never reached', context => {
  const p = packedPackage(context);
  const obsFile = (root: string) => join(root, 'kaal-publishing-handoff/tag-protection.json');
  // [what, mutation, package folder, the exact outcome the block names]: missing or unreadable evidence is UNKNOWN, only a demonstrated contradiction is FAIL.
  const attempts: Array<[string, (root: string) => void, string | undefined, 'UNKNOWN' | 'FAIL']> = [
    ['no observation in the handoff', (root) => rmSync(obsFile(root)), undefined, 'UNKNOWN'],
    ['an observation that is not JSON', (root) => writeFileSync(obsFile(root), 'not json'), undefined, 'UNKNOWN'],
    ['an observation without a repository', (root) => writeFileSync(obsFile(root), JSON.stringify({ outcome: 'PASS' })), undefined, 'UNKNOWN'],
    ['an observation whose repository is not text', (root) => writeFileSync(obsFile(root), JSON.stringify({ outcome: 'PASS', repository: 7 })), undefined, 'UNKNOWN'],
    ['an observation of another repository', (root) => writeFileSync(obsFile(root), JSON.stringify({ ...JSON.parse(readFileSync(obsFile(root), 'utf8')), repository: 'https://github.com/Other/Repo.git' })), undefined, 'FAIL'],
    ['a package folder that is not the package Pack made', (root) => { cpSync(join(root, 'packages/kaal-x'), join(root, 'packages/other'), { recursive: true }); writeFileSync(join(root, 'packages/other/package.json'), JSON.stringify({ name: 'other', version: '1.0.0' })); }, 'packages/other', 'FAIL'],
    ['a package folder whose package.json is unreadable', (root) => { cpSync(join(root, 'packages/kaal-x'), join(root, 'packages/broken'), { recursive: true }); writeFileSync(join(root, 'packages/broken/package.json'), '{'); }, 'packages/broken', 'UNKNOWN'],
    ['a package folder without a version', (root) => { cpSync(join(root, 'packages/kaal-x'), join(root, 'packages/nover'), { recursive: true }); writeFileSync(join(root, 'packages/nover/package.json'), JSON.stringify({ name: 'kaal-x' })); }, 'packages/nover', 'UNKNOWN'],
    ['a Pack receipt that is unreadable', (root) => writeFileSync(join(root, 'kaal-publishing-handoff/pack.json'), '{'), undefined, 'UNKNOWN'],
    ['a Pack receipt without a name', (root) => writeFileSync(join(root, 'kaal-publishing-handoff/pack.json'), JSON.stringify({ version: '1.0.0' })), undefined, 'UNKNOWN'],
    ['a folder that does not exist (no work tree)', () => {}, '/nonexistent/package', 'UNKNOWN'],
  ];
  for (const [what, mutate, folder, expected] of attempts) {
    const fresh = p.release({ layout: 'monorepo' }); const u = withRecordRewritten(fresh); context.after(u);
    const r2 = handoff(fresh, p.work, mutate, folder);
    assert.notEqual(r2.stage.status, 0, what); assert.equal(r2.args, null, what);
    assert.match(r2.stage.stderr, new RegExp('^' + expected + ': '), `${what}: the block names ${expected}`);
  }
});

test('GAP4: an observation that states FAIL is carried, and Ship refuses it without asking npm', async context => {
  const p = packedPackage(context); const r = p.release({ layout: 'monorepo' }); const undo = withRecordRewritten(r); context.after(undo);
  const { args } = handoff(r, p.work, (root) => { const f = join(root, 'kaal-publishing-handoff/tag-protection.json'); writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), outcome: 'FAIL' })); });
  assert.ok(args);
  const npm = fakeNpm(p.work);
  const done = await ship(r.receiptFile, [...useProtection(p, r.root, rest(p, r)), ...args!], { npm: npm.npm });
  assert.equal(done.outcome, 'FAIL'); assert.equal(npm.calls().length, 0, 'npm is never asked');
});
