/*---
id: TC701
guid: 3d4406d3-bd07-43e5-800b-a9e4b320589d
verifies: [dcae7d2e-5bb2-4db8-a2a5-0354f89f5941]
---*/
// Pass criterion: the Skill's worked example holds a defective and a corrected step. Run for real with a fake environment (the shell and jq it names, nothing of kaal-tests), the defective step fails with a jq compile error and writes no decision, and the corrected step passes in the successful scenario, fails in the unsuccessful one and exits UNKNOWN (2) in the inconclusive one.
// Target Case: it lives in the enduring solution and outlives the Change. Written first and RED: the worked example does not exist yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = join(import.meta.dirname, '..', 'skills', 'kaal-tests', 'references', 'worked-example');
const hasJq = spawnSync('jq', ['--version']).status === 0;

function run(step: string, authorization: string | undefined) {
  const work = mkdtempSync(join(tmpdir(), 'kaal-tests-we-'));
  const env: Record<string, string> = { PATH: process.env.PATH ?? '', GITHUB_OUTPUT: join(work, 'out') };
  if (authorization !== undefined) { writeFileSync(join(work, 'authorization.json'), authorization); env.AUTHORIZATION = join(work, 'authorization.json'); }
  const r = spawnSync('bash', [join(dir, step)], { encoding: 'utf8', env, cwd: work });
  return { status: r.status, text: r.stdout + r.stderr, wrote: existsSync(join(work, 'out')) && readFileSync(join(work, 'out'), 'utf8').length > 0 };
}

test('REQ19: the worked example is executable evidence, with only the environment faked', (t) => {
  if (!hasJq) return t.skip('UNKNOWN: jq is not installed here');
  assert.ok(existsSync(join(dir, 'defective.sh')) && existsSync(join(dir, 'corrected.sh')), 'the worked example holds defective.sh and corrected.sh');
  const good = JSON.stringify({ package: 'demo', version: '1.0.0', distTag: 'next' });
  const bad = run('defective.sh', good);
  assert.notEqual(bad.status, 0, 'the defective step fails when it is run');
  assert.match(bad.text, /jq: error/, 'it fails on the jq compile error');
  assert.equal(bad.wrote, false, 'a failed step writes no decision');
  const ok = run('corrected.sh', good);
  assert.equal(ok.status, 0, 'successful scenario');
  assert.equal(ok.wrote, true, 'the decision is written');
  const no = run('corrected.sh', JSON.stringify({ package: 'demo', version: '1.0.0' }));
  assert.equal(no.status, 1, 'unsuccessful scenario: no dist-tag is FAIL');
  const unknown = run('corrected.sh', undefined);
  assert.equal(unknown.status, 2, 'inconclusive scenario: no authorization is UNKNOWN, never a pass');
});
