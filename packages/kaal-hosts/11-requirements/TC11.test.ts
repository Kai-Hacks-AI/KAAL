/*---
id: TC11
guid: 07af41df-9bfd-4096-883f-ac8916aaff93
verifies: [0adf0dd6-3ebd-432e-81a1-7cc6f1501811]
---*/
// REQ6, through the public command only. The expected exit codes and result shape come from the SHARES library, never from literals here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exitCodeOf, isHelpRequest } from '@kaihacksai/kaal-shares';
import { run } from './fixtures-tag/run.ts';

for (const args of [['help'], ['--help'], ['-h'], ['github-app', 'check', '--help'], ['publisher', 'identity', 'help'], ['github-app', 'create-tag', '--help']]) {
  test(`TC11 verifies REQ6: \`kaal-hosts ${args.join(' ')}\` answers help with no result`, async () => {
    assert.ok(isHelpRequest(args.slice(-1)));
    const r = await run(args);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.result, undefined);
    assert.match(r.stdout, /kaal-hosts/);
  });
}

test('TC11 verifies REQ6: every result is the contract result and its exit code is the one the contract gives it', async () => {
  const finding = await run(['github-app', 'check', 'no-such-app']);
  const misuse = await run(['no-such-command']);
  for (const r of [finding, misuse]) {
    assert.ok(r.result, 'a result is printed');
    assert.equal(r.status, exitCodeOf(r.result));
  }
  assert.notEqual(finding.status, misuse.status, 'a finding and an execution problem are told apart');
});
