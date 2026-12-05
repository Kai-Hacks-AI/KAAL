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

test('TC14 verifies REQ7: when a later stage cannot start, the stages that started keep their facts and the missing stage is named', () => {
  const r = hostsRun(`${node} ${script('exit.mjs')} 3 | kaal-no-such-command-anywhere`);
  assert.equal(r.report.started, true, 'a stage did start');
  assert.equal(r.report.stages[0].exitCode, 3);
  assert.match(r.report.stderr, /err:/, 'the stderr of the started stage is kept');
  assert.equal(r.report.notStartedStage, 1);
  assert.ok(typeof r.report.reason === 'string' && r.report.reason.length > 0);
  assert.equal(r.report.stages[1]?.exitCode, undefined);
});

test('TC14 verifies REQ7: a child exit and a valid command that cannot start are observed facts, completed runs', () => {
  for (const line of [`${node} ${script('exit.mjs')} 7`, 'kaal-no-such-command-anywhere']) {
    const r = hostsRun(line);
    assert.equal(r.result.execution, 'COMPLETED', 'HOSTS ran correctly');
    assert.ok(r.report, 'the report is carried');
  }
});

test('TC14 verifies REQ7: an invalid invocation has no report, is rejected by the library and is an execution error for the command', async () => {
  const bad: [string, string][] = [
    [`${node} ${script('exit.mjs')} 0`, '/no/such/folder/anywhere'],
    [`${node} ${script('exit.mjs')} 0`, script('exit.mjs').replaceAll('"', '')],
    [`${node} "${script('exit.mjs')}`, folder],
    [`${node} ${script('exit.mjs')} 0 |`, folder],
    ['', folder],
  ];
  for (const [line, cwd] of bad) {
    const r = hostsRun(line, cwd);
    assert.equal(r.result.execution, 'ERROR', `a command invoked with ${JSON.stringify(line)} in ${cwd}`);
    assert.equal(r.result.outcome, undefined);
    assert.equal(r.report, undefined, 'no report is carried');
    await assert.rejects(runCommand({ commandLine: line, cwd }), { name: 'InvalidInvocation' });
  }
  const noCwd = spawnSync(process.execPath, [command, 'run', '--', 'x'], { encoding: 'utf8' });
  assert.equal(JSON.parse(noCwd.stdout).execution, 'ERROR', 'a missing --cwd is an invalid invocation');
});

test('TC14 verifies REQ7: the library runCommand returns the report the command carries', async () => {
  const line = `${node} ${script('exit.mjs')} 3 | ${node} ${script('cat.mjs')}`;
  const lib = await runCommand({ commandLine: line, cwd: folder });
  assert.deepEqual(lib, hostsRun(line).report);
});
