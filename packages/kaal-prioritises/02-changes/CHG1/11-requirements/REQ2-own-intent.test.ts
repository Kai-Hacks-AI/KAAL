/*---
id: TC591
guid: 3df29201-98b8-4521-9e2d-e09af8e0a80c
verifies: [d6c495e9-2fde-4dcd-a5e0-638a404e0f5b]
---*/
// Target Case, RED until the DO delivers `kaal-prioritises check`. It reaches the package only through the built command.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const bin = here('../../../dist/cli.js');

function check(dir: string, plans = './fixtures/plans') {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [bin, 'check', here(dir), '--plans', here(plans)], { encoding: 'utf8', env });
}

test('REQ2: a higher plan states its own intent, a derived block fails', () => {
  assert.ok(existsSync(bin), 'the built kaal-prioritises command exists');
  assert.equal(check('./fixtures/pointer').status, 0, 'a block with its own intent passes');
  assert.equal(check('./fixtures/derived').status, 1, 'a block that only points is merely derived and fails');
});
