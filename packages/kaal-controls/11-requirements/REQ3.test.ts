/*---
id: TC3
guid: fab9bcfe-25b0-45fe-957b-55ca2d80db89
verifies: [cb3fb1eb-a2c9-4ac4-85f4-d21241c7cc63]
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

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222';
const report = (cases: Record<string, string>, execution: Record<string, string>, complete = true, schema = 'kaal-tests/observer@1') => ({ schema, cases, execution, complete });
const detect = (required: unknown, rep: unknown) => run(['detect', 'required'], JSON.stringify({ required, report: rep }));
function expect(r: ReturnType<typeof run>, outcome: string, exit: number, why: string, tool = 'kaal-controls detect required') {
  assert.equal(r.status, exit, why);
  assert.equal(r.result?.schema, 'kaal-shares/result@1', why);
  assert.equal(r.result?.tool, tool, why);
  const reported = r.result?.execution === 'ERROR' ? 'ERROR' : r.result?.outcome; // an ERROR is the execution, per the SHARES vocabulary
  assert.equal(reported, outcome, why);
}

test('TC3: detect required validates the supplied Observer report and never passes on missing evidence', () => {
  expect(detect([A, B], report({ [A]: 'GREEN', [B]: 'GREEN' }, { [A]: 'succeeded', [B]: 'succeeded' })), 'PASS', 0, 'all required GREEN and complete');
  expect(detect([A], report({ [A]: 'GREEN' }, { [A]: 'failed' })), 'UNKNOWN', 2, 'GREEN evidence without a successful execution is not GREEN');
  expect(detect([A], report({ [A]: 'GREEN' }, { [A]: 'not-run' })), 'UNKNOWN', 2, 'GREEN evidence for a Case that did not run');
  const red = detect([A, B], report({ [A]: 'GREEN', [B]: 'RED' }, { [A]: 'succeeded', [B]: 'succeeded' }));
  expect(red, 'FAIL', 1, 'an established RED fails');
  assert.match(JSON.stringify(red.result?.detail), new RegExp(B), 'the failing Case is named');
  expect(detect([A, B], report({ [A]: 'UNKNOWN', [B]: 'RED' }, { [A]: 'failed', [B]: 'succeeded' }, false)), 'FAIL', 1, 'an established RED is not hidden by an unrelated UNKNOWN or an incomplete run');
  expect(detect([A], report({ [A]: 'GREEN' }, { [A]: 'succeeded' }, false)), 'UNKNOWN', 2, 'an incomplete run');
  expect(detect([A, B], report({ [A]: 'GREEN' }, { [A]: 'succeeded' })), 'UNKNOWN', 2, 'a required Case missing from the report');
  expect(detect([A], report({ [A]: 'UNKNOWN' }, { [A]: 'failed' })), 'UNKNOWN', 2, 'a required Case that is UNKNOWN');
  expect(detect([A], report({ [A]: 'RED' }, { [A]: 'failed' })), 'UNKNOWN', 2, 'a RED whose execution failed is not an established failure');
  expect(detect([A], report({ [A]: 'GREEN' }, { [A]: 'succeeded' }, true, 'x/y@1')), 'UNKNOWN', 2, 'a foreign report');
  expect(detect([], report({ [A]: 'GREEN' }, { [A]: 'succeeded' })), 'UNKNOWN', 2, 'nothing required');
  expect(detect('x', report({ [A]: 'GREEN' }, { [A]: 'succeeded' })), 'UNKNOWN', 2, 'required is no list');
  expect(run(['detect', 'required'], 'not json'), 'ERROR', 3, 'input that is no JSON object');
  expect(run(['detect', 'nothing'], '{}'), 'ERROR', 3, 'an unknown subject', 'kaal-controls');
});
