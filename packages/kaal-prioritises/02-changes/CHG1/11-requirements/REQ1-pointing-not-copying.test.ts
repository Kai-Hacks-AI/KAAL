/*---
id: TC590
guid: 5c2b5154-4912-4853-9056-737f7bbe8330
verifies: [99547215-8bcf-486f-89a0-8b6717f9604b]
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

test('REQ1: roadmap blocks point at release plans and never copy them', () => {
  assert.ok(existsSync(bin), 'the built kaal-prioritises command exists');
  assert.equal(check('./fixtures/pointer').status, 0, 'a pointing roadmap passes');
  assert.equal(check('./fixtures/copy').status, 1, 'a copying roadmap fails');
  assert.equal(check('./fixtures/dangling').status, 1, 'a reference that resolves to no release block or Case fails, it is never a PASS');
  assert.equal(check('./fixtures/missing').status, 3, 'an unreadable directory is an ERROR');
});
