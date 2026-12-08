/*---
id: TC14
guid: fbc93e52-044b-4d63-9c25-57b287b6236b
verifies: [c97f146b-39aa-419f-ab41-3f98931a0ec8]
---*/
// REQ7, through the public library `runCommand` only. The Case is OS agnostic: the same Case runs on every OS and decides nothing by platform.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runCommand } from '@kaihacksai/kaal-hosts';
import { folder, hostsRun, node, script } from "./fixtures-run/run.js";
test('TC14 verifies REQ7: a command that starts reports its exit code, stdout and stderr', async () => {
    const r = await hostsRun(`${node} ${script('exit.mjs')} 0 hello world`);
    assert.equal(r.report.started, true);
    assert.equal(r.report.stages.length, 1);
    assert.equal(r.report.stages[0].exitCode, 0);
    assert.equal(r.report.stdout, 'out:hello world\n');
    assert.match(r.report.stderr, /err:hello world/);
});
test('TC14 verifies REQ7: a non-zero exit is reported as that exit code, not as not started', async () => {
    const r = await hostsRun(`${node} ${script('exit.mjs')} 7`);
    assert.equal(r.report.started, true);
    assert.equal(r.report.stages[0].exitCode, 7);
});
test('TC14 verifies REQ7: a pipeline fails when any stage fails, even if the last succeeds, and names the first failing stage', async () => {
    const r = await hostsRun(`${node} ${script('exit.mjs')} 3 | ${node} ${script('cat.mjs')}`);
    assert.equal(r.report.started, true);
    assert.equal(r.report.stages.length, 2);
    assert.equal(r.report.stages[0].exitCode, 3);
    assert.equal(r.report.stages[1].exitCode, 0);
    assert.equal(r.report.firstFailingStage, 0);
});
test('TC14 verifies REQ7: a pipeline passes data between stages and succeeds when every stage succeeds', async () => {
    const r = await hostsRun(`${node} ${script('exit.mjs')} 0 piped | ${node} ${script('cat.mjs')}`);
    assert.equal(r.report.started, true);
    assert.equal(r.report.firstFailingStage, undefined);
    assert.equal(r.report.stdout, 'out:piped\n');
});
test('TC14 verifies REQ7: shell syntax is plain text, never interpreted', async () => {
    const r = await hostsRun(`${node} ${script('exit.mjs')} 0 a && b ; c $HOME`);
    assert.equal(r.report.stages.length, 1);
    assert.equal(r.report.stdout, 'out:a && b ; c $HOME\n');
});
test('TC14 verifies REQ7: a command that cannot start is not started, with a reason and no exit code', async () => {
    const r = await hostsRun('kaal-no-such-command-anywhere --x');
    assert.equal(r.report.started, false);
    assert.ok(typeof r.report.reason === 'string' && r.report.reason.length > 0);
    assert.equal(r.report.stages?.[0]?.exitCode, undefined);
    assert.equal(r.report.exitCode, undefined);
});
test('TC14 verifies REQ7: when a later stage cannot start, the stages that started keep their facts and the missing stage is named', async () => {
    const r = await hostsRun(`${node} ${script('exit.mjs')} 3 | kaal-no-such-command-anywhere`);
    assert.equal(r.report.started, true, 'a stage did start');
    assert.equal(r.report.stages[0].exitCode, 3);
    assert.match(r.report.stderr, /err:/, 'the stderr of the started stage is kept');
    assert.equal(r.report.notStartedStage, 1);
    assert.ok(typeof r.report.reason === 'string' && r.report.reason.length > 0);
    assert.equal(r.report.stages[1]?.exitCode, undefined);
});
test('TC14 verifies REQ7: a child exit and a valid command that cannot start are observed facts, completed runs', async () => {
    for (const line of [`${node} ${script('exit.mjs')} 7`, 'kaal-no-such-command-anywhere']) {
        const r = await hostsRun(line);
        assert.ok(r.report, 'HOSTS ran correctly and the report is carried');
    }
});
test('TC14 verifies REQ7: an invalid invocation has no report, is rejected by the library', async () => {
    const bad = [
        [`${node} ${script('exit.mjs')} 0`, '/no/such/folder/anywhere'],
        [`${node} ${script('exit.mjs')} 0`, script('exit.mjs').replaceAll('"', '')],
        [`${node} "${script('exit.mjs')}`, folder],
        [`${node} ${script('exit.mjs')} 0 |`, folder],
        ['', folder],
    ];
    for (const [line, cwd] of bad) {
        await assert.rejects(runCommand({ commandLine: line, cwd }), { name: 'InvalidInvocation' }, `a command invoked with ${JSON.stringify(line)} in ${cwd}`);
    }
    await assert.rejects(runCommand({ commandLine: 'x', cwd: undefined }), { name: 'InvalidInvocation' }, 'a missing folder is an invalid invocation');
});
