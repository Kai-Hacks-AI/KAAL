/*---
id: TC320
guid: 85e0a8a4-c536-487d-a998-629bfa91f4ca
verifies: [569820a0-ddaa-4e36-bc5d-c5505bc313ad]
---*/
// Target Case, RED until the DO renames `check` to `verify result`. Built command only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { binRel, builtRoot } from './support.ts';

test('REQ19: the testing command is verify result', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const go = (args: string[], input = '') => spawnSync(process.execPath, [join(root, binRel() ?? 'missing'), ...args], { input, encoding: 'utf8', env });
  const good = JSON.stringify({ schema: 'kaal-shares/result@1', tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'FAIL', diagnostics: [] });
  assert.equal(go(['verify', 'result', '--exit', '1'], good).status, 0, 'a conforming result with the matching exit code passes');
  assert.equal(go(['verify', 'result', '--exit', '0'], good).status, 1, 'a mismatching exit code fails');
  assert.equal(go(['verify', 'result'], '').status, 2, 'empty input is UNKNOWN');
  assert.equal(go(['check', '--exit', '1'], good).status, 3, 'check is gone: wrong usage');
  assert.equal(go(['verify'], good).status, 3, 'verify alone is wrong usage');
  assert.equal(go(['verify', 'surprise'], good).status, 3, 'an unknown noun is wrong usage');
});
