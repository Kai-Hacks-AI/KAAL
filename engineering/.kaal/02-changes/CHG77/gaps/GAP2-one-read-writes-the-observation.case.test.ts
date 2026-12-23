/*---
id: TC784
guid: b97eb2da-84f6-4ba1-8b4c-83a2c43fd26d
verifies: [d480386c-b965-4175-b200-80c4f2213f38]
---*/
// Change Test Case of CHG77: it dies with the Change. It cuts the tag-protection block out of the workflow and runs it with a fake curl.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { block, cleanEnv } from './workflow.fixture.ts';

const TAG = '@kaihacksai/kaal-hosts@0.0.1-rc.2';
const PATTERN = 'refs/tags/@kaihacksai/kaal-*@*';
const RECORD = 'https://github.com/Kai-Hacks-AI/KAAL.git';
const ruleset = (over: Record<string, unknown> = {}) => ({ id: 77, target: 'tag', enforcement: 'active', bypass_actors: [], conditions: { ref_name: { include: [PATTERN], exclude: [] } }, rules: [{ type: 'update' }, { type: 'deletion' }, { type: 'non_fast_forward' }], ...over });
const run = (served: unknown) => {
  const d = mkdtempSync(join(tmpdir(), 'chg77-')); mkdirSync(join(d, 'bin')); mkdirSync(join(d, 'pkg')); mkdirSync(join(d, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(d, 'pkg/package.json'), JSON.stringify({ name: '@kaihacksai/kaal-hosts', version: '0.0.1-rc.2' }));
  writeFileSync(join(d, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: PATTERN } }));
  writeFileSync(join(d, 'served.json'), JSON.stringify(served));
  copyFileSync(new URL('./fake-curl.sh', import.meta.url), join(d, 'bin/curl')); chmodSync(join(d, 'bin/curl'), 0o755);
  const env = cleanEnv({ PATH: `${join(d, 'bin')}:${process.env.PATH}`, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', RUNNER_TEMP: d, GITHUB_STEP_SUMMARY: join(d, 'sum') });
  const r = spawnSync('bash', ['-c', `PACKAGE=pkg; record=${RECORD}; ${block('tag-protection')}`], { cwd: d, env, encoding: 'utf8' });
  const file = join(d, 'tag-protection.json');
  return { code: r.status, obs: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null };
};

test('GAP2: a protected release tag is observed: PASS with the repository of record, the ruleset, the ref, the rules and no bypass actor', () => {
  const r = run([ruleset()]);
  assert.equal(r.code, 0);
  assert.deepEqual(r.obs && { ...r.obs, rules: [...r.obs.rules].sort() }, { outcome: 'PASS', repository: RECORD, rulesetId: 77, target: 'tag', enforcement: 'active', covers: `refs/tags/${TAG}`, rules: ['deletion', 'non_fast_forward', 'update'], bypassActors: [] });
});

test('GAP2: the policy of the base workflow is kept whole: each of its two predicates alone makes FAIL, and the observation says so', () => {
  const cases: Array<[string, Record<string, unknown>]> = [
    ['a bypass actor', { bypass_actors: [{ actor_id: 5 }] }],
    ['a missing rule', { rules: [{ type: 'update' }] }],
    ['an exclusion that hits this tag', { conditions: { ref_name: { include: [PATTERN], exclude: ['refs/tags/@kaihacksai/kaal-hosts@*'] } } }],
    ['ANOTHER tag excluded from the configured pattern (the tag is covered, the pattern is not whole)', { conditions: { ref_name: { include: [PATTERN], exclude: ['refs/tags/@kaihacksai/kaal-guides@*'] } } }],
    ['a broader include that covers this tag but is not the configured pattern', { conditions: { ref_name: { include: ['refs/tags/**'], exclude: [] } } }],
    ['the configured pattern but another ruleset target', { target: 'branch' }],
    ['an enforcement other than active', { enforcement: 'evaluate' }],
  ];
  for (const [what, over] of cases) {
    const r = run([ruleset(over)]);
    assert.notEqual(r.code, 0, `${what}: the step fails as it does today`);
    assert.equal(r.obs?.outcome, 'FAIL', what);
  }
});

test('GAP2: rulesets that cannot be read, or lack the fields to judge, are UNKNOWN in the observation, never PASS', () => {
  for (const [what, served] of [
    ['unreadable', null],
    ['no bypass actors field', [{ ...ruleset(), bypass_actors: undefined }]],
    ['no exclusion list (not read as an empty one)', [ruleset({ conditions: { ref_name: { include: [PATTERN] } } })]],
    ['an exclusion list that is not a list', [ruleset({ conditions: { ref_name: { include: [PATTERN], exclude: 'none' } } })]],
    ['no include list', [ruleset({ conditions: { ref_name: { exclude: [] } } })]],
    ['no conditions at all', [ruleset({ conditions: undefined })]],
    ['bypass actors that are not a list', [ruleset({ bypass_actors: 'none' })]],
    ['a rule without a type', [ruleset({ rules: [{ type: 'update' }, {}, { type: 'non_fast_forward' }] })]],
    ['no ruleset id', [ruleset({ id: undefined })]],
  ] as Array<[string, unknown]>) {
    const r = run(served);
    assert.notEqual(r.code, 0, what);
    assert.equal(r.obs?.outcome, 'UNKNOWN', what);
  }
});
