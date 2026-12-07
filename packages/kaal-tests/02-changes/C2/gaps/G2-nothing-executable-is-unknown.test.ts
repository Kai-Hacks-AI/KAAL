/*---
id: TC45
guid: 25c32d25-58c2-4d4c-bc7a-78c00d121250
verifies: [9f786bdd-a269-4abd-9e2c-19fbd26d91a8]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C2.
// It runs the wrapper on a prose file, a passing file and a failing file.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// The codes are SHARES', asked of SHARES (CHG10 reconciled this Case; it had the pre-SHARES numbers).
const shares = await import('@kaihacksai/kaal-shares');
const codeFor = (outcome: 'PASS' | 'FAIL' | 'UNKNOWN') => shares.exitCodeOf(shares.createResult({ tool: 'kaal-tests run', kind: 'deterministic', execution: 'COMPLETED', outcome }));

const pkg = join(import.meta.dirname, '..', '..', '..');
const wrapper = join(pkg, 'skills', 'kaal-tests', 'scripts', 'kaal-tests.mjs');

function run(name: string, text: string) {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-g2-'));
  writeFileSync(join(dir, name), text);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [wrapper, 'run', join(dir, name)], { encoding: 'utf8', env, cwd: dir });
}

test('G2: a file with nothing executable is UNKNOWN, apart from a pass and a failure', () => {
  const prose = run('T4-ship-gate.md', '# T4\n\nA prose Case.\n');
  assert.equal(prose.status, codeFor('UNKNOWN'), 'nothing executable is UNKNOWN');
  assert.match(prose.stdout + prose.stderr, /UNKNOWN/);
  assert.doesNotMatch(prose.stderr, /ERR_UNKNOWN_FILE_EXTENSION/);
  assert.equal(run('ok.test.mjs', "import {test} from 'node:test';test('ok',()=>{});").status, codeFor('PASS'));
  assert.equal(run('bad.test.mjs', "import {test} from 'node:test';import a from 'node:assert/strict';test('bad',()=>{a.equal(1,2);});").status, codeFor('FAIL'));
});
