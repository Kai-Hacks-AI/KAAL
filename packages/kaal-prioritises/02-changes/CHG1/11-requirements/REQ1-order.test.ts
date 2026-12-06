/*---
id: TC590
guid: 33236d93-b4ad-4bfa-88bb-6d13101316c5
verifies: [d7901959-b5d5-4368-9818-e963429de30b]
---*/
// Target Case, RED until the DO delivers `kaal-prioritises order`. It reaches the package only through the built command.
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

test('REQ1: candidates are ordered deterministically by value over cost', () => {
  assert.ok(existsSync(bin), 'the built kaal-prioritises command exists');
  const r = order('./fixtures/ordered', '--method', 'value-cost');
  assert.equal(r.status, 0);
  assert.deepEqual(r.result?.detail?.order, ['A', 'C', 'B']);
});
