/*---
id: TC789
guid: 429af48d-9d3c-41dd-855e-51abc7f2eed7
verifies: [d486288c-e5b9-4a2e-9e93-98d721ca2772]
---*/
// Change Test Case of CHG77: it dies with the Change. A genuinely shallow checkout (git clone --depth 1), not merely a folder that is no work tree.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { ship } from '../../../../../packages/kaal-packages/13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, git, packedPackage, shipArgs } from '../../../../../packages/kaal-packages/03-changes/CHG39/gaps/release.fixture.ts';
import { block, cleanEnv } from './workflow.fixture.ts';

const RECORD = 'https://github.com/Kai-Hacks-AI/KAAL.git';
const PATTERN = 'refs/tags/pick-pack-fixture@*';

test('GAP4: in a shallow checkout the stage-inputs block refuses (UNKNOWN), and Ship, given the checkout anyway, is UNKNOWN without asking npm', async context => {
  const p = packedPackage(context); const r = p.release({ layout: 'monorepo' });
  // A shallow clone of the delivering revision: A is there, M is not.
  const shallow = join(p.work, 'shallow'); git(p.work, 'clone', '-q', '--depth', '1', `file://${r.root}`, shallow);
  assert.equal(git(shallow, 'rev-parse', '--is-shallow-repository'), 'true', 'the checkout is genuinely shallow');
  assert.notEqual(spawnSync('git', ['-C', shallow, 'cat-file', '-e', `${r.M}^{commit}`]).status, 0, 'M is not in it');
  // The handoff a prepare job would have made.
  mkdirSync(join(shallow, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(shallow, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: PATTERN } }));
  mkdirSync(join(shallow, 'kaal-publishing-handoff'), { recursive: true });
  copyFileSync(r.receiptFile, join(shallow, 'kaal-publishing-handoff/pack.json'));
  const obs = join(shallow, 'kaal-publishing-handoff/tag-protection.json');
  writeFileSync(obs, JSON.stringify({ outcome: 'PASS', repository: RECORD, rulesetId: 1, target: 'tag', enforcement: 'active', covers: r.ref, rules: ['update', 'deletion', 'non_fast_forward'], bypassActors: [] }));
  const env = cleanEnv({ PACKAGE: 'packages/kaal-x', HANDOFF: 'kaal-publishing-handoff', GITHUB_STEP_SUMMARY: join(p.work, 'sum') });
  const stage = spawnSync('bash', ['-c', block('stage-inputs')], { cwd: shallow, env, encoding: 'utf8' });
  assert.notEqual(stage.status, 0, 'the block refuses');
  assert.match(stage.stderr, /UNKNOWN/, 'as missing evidence, not as a contradiction');
  // The same checkout given straight to Ship: its gate cannot read the ancestry.
  const was = { ...process.env }; process.env.GIT_CONFIG_COUNT = '1'; process.env.GIT_CONFIG_KEY_0 = `url.${r.record}.insteadOf`; process.env.GIT_CONFIG_VALUE_0 = RECORD;
  context.after(() => { for (const k of ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0']) delete process.env[k]; Object.assign(process.env, was); });
  const npm = fakeNpm(p.work);
  const done = await ship(r.receiptFile, [...shipArgs(p.work, r, { repository: null, remote: null, tagProtection: null }), '--repository', resolve(shallow, 'packages/kaal-x'), '--remote', RECORD, '--tag-protection', obs], { npm: npm.npm });
  assert.equal(done.outcome, 'UNKNOWN', JSON.stringify(done.detail ?? {}));
  assert.equal(npm.calls().length, 0, 'npm is never asked');
});
