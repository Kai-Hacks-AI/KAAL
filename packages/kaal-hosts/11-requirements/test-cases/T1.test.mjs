/*---
id: T1
guid: fc11834f-863b-470b-90a0-20890700a3c7
verifies: [69271120-e2c6-453f-9236-7f5c53f3433b]
hosts:
  abstraction: os
target: [real]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runCase } from '../../13-source/run-case.mjs';

const fixture = fileURLToPath(new URL('./fixtures/node-runtime.mjs', import.meta.url));
const retained = new URL('./fixtures/node24-ci.json', import.meta.url);
const caseGuid = 'fc11834f-863b-470b-90a0-20890700a3c7';

export const id = 'hosts/T1';
export const tests = ['REQ1'];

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

test('hosts/T1 verifies REQ1: HOSTS runs a Case on Node 24 or later and retains its CI evidence', () => {
  verifyExecution(runCase(fixture));
  assert.ok(existsSync(retained), 'HOSTS supplier CI evidence is missing');
  verifyRun(JSON.parse(readFileSync(retained, 'utf8')));
});
