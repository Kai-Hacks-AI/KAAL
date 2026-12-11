/*---
id: TC70
guid: b3028449-b200-4768-b2a5-8ef2e4ca866e
verifies: [5c8bbcfc-8b35-4b4a-821b-23fa18400f37]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastResult, run } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { PROMPT, evalFolder, withKaal } from '../../../11-requirements/test-cases/fixtures/eval-folder.ts';

const BASS = ['bare', 'agents', 'skill', 'script'].map((id) => ({ id, couldShow: `what ${id} adds`, gives: `what the agent receives at ${id}` }));
const check = (kaal: Record<string, unknown>, files: Record<string, string | null> = {}) => {
  const r = run(['verify', 'eval', evalFolder({ ...withKaal(kaal), ...files }), '--definition']);
  const result = lastResult(r.stdout);
  return { exit: r.status, outcome: result?.outcome, codes: (result?.diagnostics ?? []).map((d) => d.code) };
};

test('GAP6: a BASS definition with no run is PASS on its own', () => {
  const v = check({ arms: BASS });
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('GAP6: the definition check reads no run: an unreadable run folder does not matter', () => {
  const v = check({ arms: BASS }, { 'runs/261210-01/run.json': '{ not json' });
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
});

test('GAP6: the definition check ignores whatever a run folder holds, a binary artifact included', () => {
  const v = check({ arms: BASS }, { 'runs/261210-01/artifact.bin': 'MZ\u0000\u0001\u0002\u0003' });
  assert.equal(v.outcome, 'PASS', JSON.stringify(v));
  assert.equal(v.exit, 0);
});

test('GAP6: a definition that is not BASS is FAIL on its own', () => {
  const v = check({ arms: BASS.slice(1) });
  assert.equal(v.exit, 1);
  assert.ok(v.codes.includes('ARMS_BASS'), `${v.codes}`);
});

test('GAP6: a prompt that names a command of the package is FAIL TASK_ROUTE', () => {
  const v = check({ arms: BASS, binaries: ['run.mjs'] });
  assert.equal(v.exit, 1, PROMPT);
  assert.ok(v.codes.includes('TASK_ROUTE'), `${v.codes}`);
});
