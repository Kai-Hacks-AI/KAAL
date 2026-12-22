/*---
id: TC784
guid: b97eb2da-84f6-4ba1-8b4c-83a2c43fd26d
verifies: [d480386c-b965-4175-b200-80c4f2213f38]
---*/
// Change Test Case of CHG77: it dies with the Change. It cuts the tag-protection block out of the source workflow and runs it with a fake curl.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const wf = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const a = wf.indexOf('# tag-protection-begin'), b = wf.indexOf('# tag-protection-end');
const block = (): string => { assert.ok(a >= 0 && b > a, 'the block exists'); return wf.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n'); };
const TAG = '@kaihacksai/kaal-hosts@0.0.1-rc.2';
const RECORD = 'https://github.com/Kai-Hacks-AI/KAAL.git';
const ruleset = (over: Record<string, unknown> = {}) => ({ id: 77, target: 'tag', enforcement: 'active', bypass_actors: [], conditions: { ref_name: { include: ['refs/tags/@kaihacksai/kaal-*@*'], exclude: [] } }, rules: [{ type: 'update' }, { type: 'deletion' }, { type: 'non_fast_forward' }], ...over });
const run = (served: unknown) => {
  const d = mkdtempSync(join(tmpdir(), 'chg77-')); mkdirSync(join(d, 'bin')); mkdirSync(join(d, 'pkg'));
  writeFileSync(join(d, 'pkg/package.json'), JSON.stringify({ name: '@kaihacksai/kaal-hosts', version: '0.0.1-rc.2' }));
  writeFileSync(join(d, 'served.json'), JSON.stringify(served));
  copyFileSync(new URL('./fake-curl.sh', import.meta.url), join(d, 'bin/curl'));
  chmodSync(join(d, 'bin/curl'), 0o755);
  const script = `PACKAGE=pkg; record=${RECORD}; ${block()}`;
  const env = { ...process.env, PATH: `${join(d, 'bin')}:${process.env.PATH}`, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', RUNNER_TEMP: d, GITHUB_STEP_SUMMARY: join(d, 'sum') }; delete (env as Record<string, unknown>).NODE_TEST_CONTEXT;
  const r = spawnSync('bash', ['-c', script], { cwd: d, env, encoding: 'utf8' });
  const file = join(d, 'tag-protection.json');
  return { code: r.status, obs: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null };
};

test('GAP2: a protected release tag is observed: PASS with the repository of record, the ruleset, the ref, the rules and no bypass actor', () => {
  const r = run([ruleset()]);
  assert.equal(r.code, 0);
  assert.deepEqual(r.obs && { ...r.obs, rules: [...r.obs.rules].sort() }, { outcome: 'PASS', repository: RECORD, rulesetId: 77, target: 'tag', enforcement: 'active', covers: `refs/tags/${TAG}`, rules: ['deletion', 'non_fast_forward', 'update'], bypassActors: [] });
});

test('GAP2: a bypass actor, a missing rule or an exclusion that hits the tag is FAIL, and the observation says so', () => {
  for (const over of [{ bypass_actors: [{ actor_id: 5 }] }, { rules: [{ type: 'update' }] }, { conditions: { ref_name: { include: ['refs/tags/@kaihacksai/kaal-*@*'], exclude: ['refs/tags/@kaihacksai/kaal-hosts@*'] } } }]) {
    const r = run([ruleset(over)]);
    assert.notEqual(r.code, 0, 'the step fails as it does today');
    assert.equal(r.obs?.outcome, 'FAIL', JSON.stringify(over));
  }
});

test('GAP2: rulesets that cannot be read are UNKNOWN in the observation, never PASS', () => {
  const r = run(null);
  assert.notEqual(r.code, 0);
  assert.equal(r.obs?.outcome, 'UNKNOWN');
});
