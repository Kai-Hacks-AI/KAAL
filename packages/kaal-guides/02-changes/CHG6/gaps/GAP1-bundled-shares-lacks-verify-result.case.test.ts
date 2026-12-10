/*---
id: TC24
guid: 0d26b793-e732-40cb-94c3-a46c1e9b392c
verifies: [f37c9927-8a77-407f-9139-756540dfa4c4]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG6.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { test } from 'node:test';

const bin = new URL('../../../node_modules/.bin/kaal-shares', import.meta.url).pathname;
const result = JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', diagnostics: [] });

test('GAP1: the bundled SHARES verifies a GUIDES result through verify result on standard input', (context) => {
  try { accessSync(bin, constants.X_OK); } catch { return context.todo('UNKNOWN: the bundled kaal-shares is not installed'); }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = (args, input) => spawnSync(bin, args, { input, encoding: 'utf8', env });
  assert.equal(run(['verify', 'result', '--exit', '0'], result).status, 0, 'a conforming result with the matching exit code passes');
  assert.equal(run(['verify', 'result', '--exit', '1'], result).status, 1, 'a mismatching exit code fails');
});
