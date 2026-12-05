/*---
id: TC5
guid: 10287abd-081f-4fbe-b547-8f18dfb385ac
verifies: [e90ff4e3-ec3a-4528-aad7-d547def53f77]
---*/
// Change Case of CHG2: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../../13-source/kaal-hosts.ts', import.meta.url));

test('TC5 verifies GAP2: HOSTS has a Publisher declaration whose logo and abilities are sound', () => {
  const r = spawnSync(process.execPath, [command, 'github-app', 'check', 'publisher'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /verified/);
});
