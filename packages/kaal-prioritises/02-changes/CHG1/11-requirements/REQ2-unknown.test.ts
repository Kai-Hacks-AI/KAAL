/*---
id: TC591
guid: 7e532fe4-41e9-4913-a129-a45ba877a0b3
verifies: [b4efdb8b-27dc-4647-82fe-490679736a0f]
---*/
// Target Case, RED until the DO delivers `kaal-prioritises order`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const bin = here('../../../dist/cli.js');

function order(dir: string, ...extra: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin, 'order', here(dir), ...extra], { encoding: 'utf8', env });
  const last = r.stdout.trim().split('\n').pop() ?? '';
  let result: any = null;
  try { result = JSON.parse(last); } catch { /* no result line */ }
  return { status: r.status, result };
}

test('REQ2: an undeclared candidate is UNKNOWN and never ranked', () => {
  assert.ok(existsSync(bin), 'the built kaal-prioritises command exists');
  const r = order('./fixtures/incomplete', '--method', 'value-cost');
  assert.equal(r.status, 2);
  assert.deepEqual(r.result?.detail?.unknown, ['B']);
  assert.equal(r.result?.detail?.order, undefined, 'no order is stated');
  const none = order('./fixtures/ordered');
  assert.equal(none.status, 2, 'no method selected is UNKNOWN, there is no default');
  assert.equal(none.result?.detail?.order, undefined);
  assert.equal(order('./fixtures/ordered', '--method', 'nope').status, 3, 'an unsupported method is an ERROR');
  assert.equal(order('./fixtures/missing', '--method', 'value-cost').status, 3, 'an unreadable directory is an ERROR');
});
