/*---
id: TC23
guid: 3cf57a2d-34ce-4f59-92da-8e6d20a37f84
verifies: [bddf1de9-f457-483e-a724-8882c8a5e7ad]
---*/
// Release Case of CHG9 (Amendment 1): BLK1 is met when the CI run of each operating system (Linux, Windows, macOS) for the promotion commit
// passed under plain `node --test`. It reads the check runs of that commit that the consumer passes in through HOSTS_CHG9_BLK1_RUNS and names
// the commit through HOSTS_CHG9_SOURCE_REVISION. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, wrong-commit,
// unfinished or malformed evidence is UNKNOWN (skipped), never GREEN; RED is only a run that ran and failed.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judgeBlk1, judgeOperatingSystem } from './os-runs.ts';

const sha = '0123456789abcdef0123456789abcdef01234567';
const run = (host: string, conclusion: string | null, head = sha, status = 'completed', id = 1) => ({ id, name: `verify OS (${host})`, head_sha: head, status, conclusion });

test('BLK1 reader: a completed run for this commit decides, anything else is UNKNOWN', () => {
  assert.equal(judgeOperatingSystem([run('Linux', 'success')], 'Linux', sha).verdict, 'GREEN');
  assert.equal(judgeOperatingSystem([run('Linux', 'failure')], 'Linux', sha).verdict, 'RED');
  assert.equal(judgeOperatingSystem([], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([run('Linux', 'success', 'f'.repeat(40))], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([run('Linux', null, sha, 'in_progress')], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([run('Linux', 'cancelled')], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([run('Windows', 'success')], 'Linux', sha).verdict, 'UNKNOWN');
});

test('BLK1 reader: the latest run per operating system decides, an older run never masks it', () => {
  assert.equal(judgeOperatingSystem([run('Linux', 'success', sha, 'completed', 1), run('Linux', 'failure', sha, 'completed', 2)], 'Linux', sha).verdict, 'RED');
  assert.equal(judgeOperatingSystem([run('Linux', 'failure', sha, 'completed', 1), run('Linux', 'success', sha, 'completed', 2)], 'Linux', sha).verdict, 'GREEN');
  assert.equal(judgeOperatingSystem([run('Linux', 'success', sha, 'completed', 1), run('Linux', null, sha, 'in_progress', 2)], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([run('Linux', 'success', sha, 'completed', 1), run('Linux', 'cancelled', sha, 'completed', 2)], 'Linux', sha).verdict, 'UNKNOWN');
  // the order of the list is not the order of the runs
  assert.equal(judgeOperatingSystem([run('Linux', 'failure', sha, 'completed', 9), run('Linux', 'success', sha, 'completed', 3)], 'Linux', sha).verdict, 'RED');
  // a run of another commit never counts, even when it is the newest
  assert.equal(judgeOperatingSystem([run('Linux', 'success', sha, 'completed', 1), run('Linux', 'failure', 'f'.repeat(40), 'completed', 5)], 'Linux', sha).verdict, 'GREEN');
});

test('BLK1 reader: a malformed entry is UNKNOWN, never GREEN', () => {
  const ok = run('Linux', 'success');
  assert.equal(judgeOperatingSystem([ok, { name: 'verify OS (Linux)', head_sha: sha, status: 'completed', conclusion: 'failure' }], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([ok, { id: 'x', name: 'verify OS (Linux)', head_sha: sha, status: 'completed' }], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([ok, { id: 2, name: 'verify OS (Linux)', status: 'completed', conclusion: 'failure' }], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([ok, null], 'Linux', sha).verdict, 'UNKNOWN');
  assert.equal(judgeOperatingSystem([ok, 'text'], 'Linux', sha).verdict, 'UNKNOWN');
});

test('BLK1 reader: no evidence is UNKNOWN, never GREEN', () => {
  assert.equal(judgeBlk1(undefined, sha).verdict, 'UNKNOWN');
  assert.equal(judgeBlk1('/nonexistent/runs.json', sha).verdict, 'UNKNOWN');
  assert.equal(judgeBlk1('/nonexistent/runs.json', undefined).verdict, 'UNKNOWN');
});

test('BLK1: the HOSTS Cases pass on Linux, Windows and macOS for the promotion commit', (t) => {
  const { verdict, reason } = judgeBlk1(process.env.HOSTS_CHG9_BLK1_RUNS, process.env.HOSTS_CHG9_SOURCE_REVISION);
  if (verdict === 'UNKNOWN') return t.skip(`UNKNOWN: ${reason}`);
  assert.equal(verdict, 'GREEN', reason);
});
