/*---
id: TC2
guid: 72d3b12c-5281-4647-85c6-e6150a815e69
verifies: [7f363d97-6c47-4a7f-9304-583a8a273103]
---*/
// Permanent requirement Test Case: the What through the public interface only. It stays when the architecture changes. Imports nothing outside node:*. RED today: kaal-controls does not exist.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

/** The command runs in its own process: a test runner's context must not leak into it. */
function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return env;
}


const pkg = join(import.meta.dirname, '..');
const cli = join(pkg, 'dist', 'skills', 'kaal-controls', 'scripts', 'kaal-controls.js');
function run(args: string[], input?: string) {
  const r = spawnSync('node', [cli, ...args], { encoding: 'utf8', input, env: cleanEnv() });
  let result: any;
  try { result = JSON.parse(r.stdout.trim().split('\n').pop() ?? ''); } catch { /* not a result */ }
  return { status: r.status, result, out: r.stdout };
}

test('TC2: help, verify self and wrong use follow the SHARES command contract', () => {
  for (const word of ['help', '--help', '-h']) {
    const r = run([word]);
    assert.equal(r.status, 0, `${word} exits 0`);
    assert.match(r.out, /kaal-controls/);
    assert.match(r.out, /detect/);
    assert.match(r.out, /verify self/);
  }
  const self = run(['verify', 'self']);
  assert.equal(self.status, 0, 'verify self passes on the shipped Skill');
  assert.equal(self.result?.schema, 'kaal-shares/result@1');
  assert.equal(self.result?.tool, 'kaal-controls verify self');
  assert.equal(self.result?.outcome, 'PASS');
  for (const args of [[], ['nonsense'], ['detect']]) {
    const bad = run(args);
    assert.equal(bad.status, 3, `wrong use ${JSON.stringify(args)} is exit 3`);
    assert.equal(bad.result?.execution, 'ERROR', 'wrong use is an execution ERROR (SHARES vocabulary)');
  }
});
