/*---
id: TC14
guid: fbc93e52-044b-4d63-9c25-57b287b6236b
verifies: [c97f146b-39aa-419f-ab41-3f98931a0ec8]
---*/
// REQ7, through the public command and the public library `runCommand`. The Case is OS agnostic: the same Case runs on every OS and decides nothing by platform.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { runCommand } from '@kaihacksai/kaal-hosts';
import { command, folder, hostsRun, node, script } from './fixtures-run/run.ts';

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

test('TC14 verifies REQ7: when a later stage cannot start, the stages that started keep their facts and the missing stage is named', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 3 | kaal-no-such-command-anywhere`);
  assert.equal(r.report.started, true, 'a stage did start');
  assert.equal(r.report.stages[0].exitCode, 3);
  assert.match(r.report.stderr, /err:/, 'the stderr of the started stage is kept');
  assert.equal(r.report.notStartedStage, 1);
  assert.ok(typeof r.report.reason === 'string' && r.report.reason.length > 0);
  assert.equal(r.report.stages[1]?.exitCode, undefined);
});

test('TC14 verifies REQ7: a child exit and a command that cannot start are reported facts, a HOSTS fault is an execution error', () => {
  for (const line of [`${node} ${script('exit.mjs')} 7`, 'kaal-no-such-command-anywhere']) {
    const r = hostsRun(line);
    assert.equal(r.result.execution, 'COMPLETED', 'HOSTS ran correctly');
  }
  const misuse = spawnSync(process.execPath, [command, 'run', '--', 'x'], { encoding: 'utf8' });
  assert.equal(JSON.parse(misuse.stdout).execution, 'ERROR', 'a missing --cwd is a HOSTS execution error');
});

test('TC14 verifies REQ7: the library runCommand returns the report the command carries', async () => {
  const line = `${node} ${script('exit.mjs')} 3 | ${node} ${script('cat.mjs')}`;
  const lib = await runCommand({ commandLine: line, cwd: folder });
  assert.deepEqual(lib, hostsRun(line).report);
});
