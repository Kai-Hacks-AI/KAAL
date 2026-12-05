/*---
id: TC14
guid: fbc93e52-044b-4d63-9c25-57b287b6236b
verifies: [c97f146b-39aa-419f-ab41-3f98931a0ec8]
---*/
// REQ7, through the public command only. The Case is OS agnostic: the same Case runs on every OS and decides nothing by platform.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hostsRun, node, script } from './fixtures-run/run.ts';

test('TC14 verifies REQ7: a command that starts reports its exit code, stdout and stderr', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 0 hello world`);
  assert.equal(r.report.started, true);
  assert.equal(r.report.stages.length, 1);
  assert.equal(r.report.stages[0].exitCode, 0);
  assert.equal(r.report.stdout, 'out:hello world\n');
  assert.match(r.report.stderr, /err:hello world/);
});

test('TC14 verifies REQ7: a non-zero exit is reported as that exit code, not as not started', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 7`);
  assert.equal(r.report.started, true);
  assert.equal(r.report.stages[0].exitCode, 7);
});

test('TC14 verifies REQ7: a pipeline fails when any stage fails, even if the last succeeds, and names the first failing stage', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 3 | ${node} ${script('cat.mjs')}`);
  assert.equal(r.report.started, true);
  assert.equal(r.report.stages.length, 2);
  assert.equal(r.report.stages[0].exitCode, 3);
  assert.equal(r.report.stages[1].exitCode, 0);
  assert.equal(r.report.firstFailingStage, 0);
});

test('TC14 verifies REQ7: a pipeline passes data between stages and succeeds when every stage succeeds', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 0 piped | ${node} ${script('cat.mjs')}`);
  assert.equal(r.report.started, true);
  assert.equal(r.report.firstFailingStage, undefined);
  assert.equal(r.report.stdout, 'out:piped\n');
});

test('TC14 verifies REQ7: shell syntax is plain text, never interpreted', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 0 a && b ; c $HOME`);
  assert.equal(r.report.stages.length, 1);
  assert.equal(r.report.stdout, 'out:a && b ; c $HOME\n');
});

test('TC14 verifies REQ7: a command that cannot start is not started, with a reason and no exit code', () => {
  const r = hostsRun('kaal-no-such-command-anywhere --x');
  assert.equal(r.report.started, false);
  assert.ok(typeof r.report.reason === 'string' && r.report.reason.length > 0);
  assert.equal(r.report.stages?.[0]?.exitCode, undefined);
  assert.equal(r.report.exitCode, undefined);
});

test('TC14 verifies REQ7: a folder that does not exist is not started', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 0`, '/no/such/folder/anywhere');
  assert.equal(r.report.started, false);
  assert.equal(r.report.exitCode, undefined);
});
