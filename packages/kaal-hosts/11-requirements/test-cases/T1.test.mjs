/*---
id: T1
guid: fc11834f-863b-470b-90a0-20890700a3c7
verifies: [69271120-e2c6-453f-9236-7f5c53f3433b]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runCase } from '../../13-source/run-case.mjs';

const fixture = fileURLToPath(new URL('./fixtures/node-runtime.mjs', import.meta.url));
const retained = new URL('./fixtures/node24-ci.json', import.meta.url);
const caseGuid = 'fc11834f-863b-470b-90a0-20890700a3c7';

function verifyExecution({ node, exitCode, signal, stdout }) {
  assert.match(node, /^v\d+\.\d+\.\d+$/);
  assert.ok(Number(node.slice(1).split('.')[0]) >= 24);
  assert.equal(exitCode, 0, stdout);
  assert.equal(signal, null);
  assert.match(stdout, /^ok 1 - HOSTS fixture completes on Node 24 or later$/m);
  assert.ok(stdout.split('\n').includes(`# Node ${node}`));
}

function verifyRun(record) {
  assert.equal(record.caseGuid, caseGuid);
  assert.equal(record.repository.toLowerCase(), 'kai-hacks-ai/kaal');
  assert.match(record.runId, /^\d+$/);
  assert.match(record.attempt, /^[1-9]\d*$/);
  assert.match(record.revision, /^[0-9a-f]{40}$/);
  assert.equal(record.job, 'node-case');
  verifyExecution(record.execution);
}

test('T1 verifies REQ1: HOSTS runs a Case on Node 24 or later and retains its CI evidence', () => {
  const execution = runCase(fixture);
  const destination = process.env.KAAL_HOSTS_CI_RECORD;
  if (destination) {
    assert.equal(process.env.GITHUB_ACTIONS, 'true');
    const record = {
      caseGuid,
      repository: process.env.GITHUB_REPOSITORY,
      runId: process.env.GITHUB_RUN_ID,
      attempt: process.env.GITHUB_RUN_ATTEMPT,
      revision: process.env.GITHUB_SHA,
      job: process.env.GITHUB_JOB,
      execution,
    };
    writeFileSync(destination, `${JSON.stringify(record, null, 2)}\n`);
    verifyRun(record);
    return;
  }
  verifyExecution(execution);
  assert.ok(existsSync(retained), 'HOSTS supplier CI evidence is missing');
  verifyRun(JSON.parse(readFileSync(retained, 'utf8')));
});
