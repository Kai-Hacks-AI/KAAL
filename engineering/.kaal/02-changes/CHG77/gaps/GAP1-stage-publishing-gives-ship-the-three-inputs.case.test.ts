/*---
id: TC783
guid: 380055a5-add0-47ec-b2b7-93b690ff3bb0
verifies: [8043d5b4-89bd-42d9-a796-7be6ca639af4]
---*/
// Change Test Case of CHG77: it dies with the Change. It reads the source workflow; TC786 runs the same blocks for real.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { block, job, wf } from './workflow.fixture.ts';

test('GAP1: the Ship call carries the three inputs from the stage-inputs block, which names the three options', () => {
  const call = wf.split('\n').find((l) => /packages-tool\.sh ship /.test(l)); assert.ok(call, 'the Ship call exists');
  assert.match(call!, /"\$\{SHIP_ARGS\[@\]\}"/, 'the call passes the arguments the block built');
  const b = block('stage-inputs');
  for (const option of ['--repository', '--remote', '--tag-protection']) assert.ok(b.includes(option), `the block names ${option}`);
});

test('GAP1: the stage job has what the block reads: the package folder of this run and the full history', () => {
  const stage = job('stage-publishing');
  assert.match(stage, /\n {6}PACKAGE: \$\{\{ inputs\.package \}\}/, 'PACKAGE is defined in the stage job, not inherited from prepare');
  assert.match(stage.slice(stage.indexOf('actions/checkout'), stage.indexOf('actions/setup-node')), /fetch-depth: 0/, 'M must be an ancestor that can be read');
});

test('GAP1: the repository of record is built once in each job, from publishing.json', () => {
  assert.equal((wf.match(/record="https:\/\/github\.com\/\$\(jq -r \.github\.repository engineering\/\.kaal\/config\/publishing\.json\)\.git"/g) ?? []).length, 2, 'once in prepare, once in stage');
});
