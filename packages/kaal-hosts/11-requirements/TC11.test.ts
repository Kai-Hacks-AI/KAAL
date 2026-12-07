/*---
id: TC11
guid: 07af41df-9bfd-4096-883f-ac8916aaff93
verifies: [0adf0dd6-3ebd-432e-81a1-7cc6f1501811]
---*/
// REQ6, through the public command only. The expected exit codes and result shape come from the SHARES library, never from literals here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exitCodeOf, isHelpRequest } from '@kaihacksai/kaal-shares';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { declared, run } from './fixtures-tag/run.ts';

for (const args of [['help'], ['--help'], ['-h'], ['github-app', 'check', '--help'], ['publisher', 'identity', 'help'], ['github-app', 'create-tag', '--help']]) {
  test(`TC11 verifies REQ6: \`kaal-hosts ${args.join(' ')}\` answers help with no result`, async () => {
    assert.ok(isHelpRequest(args.slice(-1)));
    const r = await run(args);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.result, undefined);
    assert.match(r.stdout, /kaal-hosts/);
  });
}

// Conformance is judged by the packaged `kaal-shares check`, independent of the exit-code mapping, which this Case never restates.
function conforms(r: { status: number | null; stdout: string }): { status: number | null; result: any } {
  const dir = mkdtempSync(join(tmpdir(), 'tc11-'));
  const file = join(dir, 'result.json');
  writeFileSync(file, r.stdout.trim().split('\n').pop() ?? '');
  const out = spawnSync('kaal-shares', ['check', file, '--exit', String(r.status)], { encoding: 'utf8', env: { ...process.env, PATH: `${join(process.cwd(), 'node_modules', '.bin')}${delimiter}${process.env.PATH}` }, shell: process.platform === 'win32' });
  rmSync(dir, { recursive: true, force: true });
  let result: any; try { result = JSON.parse(out.stdout.trim().split('\n').pop() ?? ''); } catch { /* unreadable */ }
  return { status: out.status, result };
}

test('TC11 verifies REQ6: every result conforms to the SHARES contract, exit code included, as the SHARES check judges it', async () => {
  const runs = [await run(['github-app', 'check', 'no-such-app']), await run(['no-such-command']), await run(['github-app', 'check', 'publisher', '--declarations', declared])];
  for (const r of runs) {
    assert.ok(r.result, 'a result is printed');
    const c = conforms(r);
    assert.equal(c.result?.outcome, 'PASS', `${JSON.stringify(c.result)} for ${r.stdout}`);
  }
});

test('TC11 verifies REQ6: an expected finding is a completed execution with the exact outcome FAIL for the undeclared App, an execution error is an ERROR execution with none', async () => {
  const finding = await run(['github-app', 'check', 'no-such-app']);
  assert.equal(finding.result.execution, 'COMPLETED', 'a finding is not an execution error');
  assert.equal(finding.result.outcome, 'FAIL', 'an App that is not declared is a known FAIL, not an unknown');
  assert.equal(finding.status, exitCodeOf(finding.result));
  const misuse = await run(['no-such-command']);
  assert.equal(misuse.result.execution, 'ERROR', 'misuse is an execution error');
  assert.equal(misuse.result.outcome, undefined, 'an execution error carries no outcome');
  assert.equal(misuse.status, exitCodeOf(misuse.result));
  assert.notEqual(finding.result.execution, misuse.result.execution);
});
