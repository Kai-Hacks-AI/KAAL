/*---
id: TC11
guid: 07af41df-9bfd-4096-883f-ac8916aaff93
verifies: [0adf0dd6-3ebd-432e-81a1-7cc6f1501811]
---*/
// REQ6, through the public command only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './fixtures-tag/run.ts';

for (const args of [['help'], ['--help'], ['-h'], ['github-app', 'check', '--help'], ['publisher', 'identity', 'help'], ['github-app', 'create-tag', '--help']]) {
  test(`TC11 verifies REQ6: \`kaal-hosts ${args.join(' ')}\` prints plain-text help, exits 0 and prints no result`, async () => {
    const r = await run(args);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.result, undefined);
    assert.match(r.stdout, /kaal-hosts/);
    assert.match(r.stdout, /usage/i);
  });
}

test('TC11 verifies REQ6: an unknown command is an execution ERROR (exit 3, not FAIL) and still prints a result, never PASS', async () => {
  const r = await run(['no-such-command']);
  assert.equal(r.status, 3);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.execution, 'ERROR');
  assert.equal(r.result.outcome, undefined);
});

test('TC11 verifies REQ6: a command prints one result whose outcome matches its exit code', async () => {
  const r = await run(['github-app', 'check', 'no-such-app']);
  assert.equal(r.status, 1);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.result.outcome, 'FAIL');
});
