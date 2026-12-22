/*---
id: TC785
guid: af771144-1031-47c9-a5e0-2f019df31b64
verifies: [10be9d71-dcfd-48a9-82ae-f19f448378b6]
---*/
// Change Test Case of CHG77: it dies with the Change. It reads the workflow, and runs the protection.json block for real.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { block, cleanEnv, wf } from './workflow.fixture.ts';

test('GAP3: the rulesets are read in one place: no second gh api read, no copied ruleset file', () => {
  const reads = wf.split('\n').filter((l) => !/^\s*#/.test(l) && /\/rulesets/.test(l));
  assert.ok(reads.length >= 1 && reads.every((l) => /curl/.test(l)), 'every read is the observation block\'s curl read');
  assert.ok(!/RULESET_FILE|candidate\.json|gh api[^\n]*rulesets/.test(wf), 'the second read and its copy are gone');
});

const derive = (observation: unknown | undefined) => {
  const d = mkdtempSync(join(tmpdir(), 'chg77-')); mkdirSync(join(d, 'kaal-publishing-handoff'));
  if (observation !== undefined) writeFileSync(join(d, 'tag-protection.json'), JSON.stringify(observation));
  const r = spawnSync('bash', ['-c', `set -e; REGISTRY=https://registry.npmjs.org; ${block('protection-json')}`], { cwd: d, env: cleanEnv({ RUNNER_TEMP: d }), encoding: 'utf8' });
  const f = join(d, 'kaal-publishing-handoff/protection.json');
  let p: any = null; try { p = JSON.parse(readFileSync(f, 'utf8')); } catch { /* none written */ }
  let o: any = null; try { o = JSON.parse(readFileSync(join(d, 'kaal-publishing-handoff/tag-protection.json'), 'utf8')); } catch { /* none carried */ }
  return { code: r.status, p, o };
};

test('GAP3: protection.json is derived from the observation: verified only on PASS, and the observation travels with it', () => {
  const pass = derive({ outcome: 'PASS', repository: 'x' });
  assert.equal(pass.code, 0); assert.equal(pass.p?.verified, true); assert.equal(pass.p?.protection, 'release-tag-immutability'); assert.equal(pass.o?.outcome, 'PASS');
  for (const outcome of ['FAIL', 'UNKNOWN', 'maybe']) assert.notEqual(derive({ outcome }).p?.verified, true, `${outcome} is never verified`);
});

test('GAP3: no observation, no protection.json: the step fails and nothing is written', () => {
  const none = derive(undefined);
  assert.notEqual(none.code, 0); assert.equal(none.p, null);
});
