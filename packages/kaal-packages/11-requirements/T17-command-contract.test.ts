/*---
id: TC76
guid: 9b29acd6-15a5-4395-b81c-6d95c040083c
verifies: [6297db71-f833-426d-9033-3b898d667b19]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/source.ts';

// The contract belongs to SHARES: the library says what conforms and which exit code a result has. Without it this
// observation is UNKNOWN (skipped), never GREEN. Written against the TypeScript baseline of CHG25, so it fails at the import before that.
let shares: any;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}

const lastLine = (text: string) => text.trim().split('\n').pop() ?? '';
const COMMANDS = ['pick', 'pack', 'ship', 'confirm', 'list'];

test('TC76 verifies REQ14: help is plain help, exit 0, no result, for the command and each subcommand', { skip: !shares }, context => {
  const { command } = setup(context);
  for (const args of [['help'], ['--help'], ['-h'], ...COMMANDS.flatMap(name => [[name, 'help'], [name, '--help'], [name, '-h']])]) {
    const run = command(...args);
    assert.equal(run.status, 0, `${args.join(' ')} exits 0: ${run.stderr}`);
    assert.ok(run.stdout.trim().length > 0, `${args.join(' ')} prints help on stdout`);
    assert.equal(run.stderr, '', `${args.join(' ')} prints nothing on stderr`);
    let parsed: any;
    try {
      parsed = JSON.parse(lastLine(run.stdout));
    } catch {
      parsed = undefined;
    }
    assert.ok(!parsed || typeof parsed !== 'object' || parsed.schema === undefined, `${args.join(' ')} prints no result line`);
  }
  const help = command('--help').stdout;
  for (const name of COMMANDS) assert.match(help, new RegExp(name), `the command help names ${name}`);
  for (const flag of ['--policy', '--protection', '--expect']) assert.match(command('ship', '--help').stdout + command('confirm', '--help').stdout, new RegExp(flag), `the usage of Ship and Confirm names ${flag}`);
});

test('TC76 verifies REQ14: a wrong invocation is a conforming ERROR result, not a usage line', { skip: !shares }, context => {
  const { command } = setup(context);
  for (const args of [[], ['bogus'], ['pick'], ['pack'], ['ship'], ['confirm'], ['list'], ['pick', '--unknown']]) {
    const run = command(...args);
    const result = JSON.parse(lastLine(run.stdout));
    assert.deepEqual(shares.problemsOf(result), [], `${args.join(' ') || '(no arguments)'} prints a conforming result`);
    assert.equal(result.execution, 'ERROR', 'a misuse is ERROR');
    assert.ok(result.diagnostics.length > 0, 'the diagnostics say why');
    assert.equal(run.status, shares.exitCodeOf(result), 'the exit code is the one the library gives the result');
    assert.notEqual(run.status, 0);
  }
});

function smallPackage(root: string) {
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'result-fixture', version: '1.0.0', license: 'MIT', bin: { 'result-fixture': 'index.js' }, files: ['index.js'] }));
  writeFileSync(join(root, 'README.md'), '# Fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, 'index.js'), '#!/usr/bin/env node\nconsole.log("fixture ran");\n', { mode: 0o755 });
}

test('TC76 verifies REQ14: Pick and Pack print one conforming result and keep their report in detail.report', { skip: !shares }, context => {
  const { work, command, toolTarball } = setup(context);
  const source = join(work, 'result-source');
  smallPackage(source);

  const picked = command('pick', source);
  const pickLines = picked.stdout.trim().split('\n');
  assert.equal(pickLines.length, 1, 'stdout holds the result and nothing else');
  const pick = JSON.parse(pickLines[0]);
  assert.deepEqual(shares.problemsOf(pick), []);
  assert.equal(picked.status, shares.exitCodeOf(pick));
  assert.equal(picked.status, 0, picked.stderr);
  assert.equal(typeof pick.detail.report.handoff, 'string', 'the previous Pick report, unchanged, is in detail.report');

  const packed = command('pack', pick.detail.report.handoff, '--tool-tarball', toolTarball);
  assert.equal(packed.stdout.trim().split('\n').length, 1, 'stdout holds the result and nothing else');
  const pack = JSON.parse(packed.stdout.trim());
  assert.deepEqual(shares.problemsOf(pack), []);
  assert.equal(packed.status, shares.exitCodeOf(pack));
  assert.equal(packed.status, 0, packed.stderr);
  assert.equal(typeof pack.detail.report.tarball, 'string', 'the previous Pack report, unchanged, is in detail.report');
});

test('TC76 verifies REQ14: a package that is not ready-to-pack is a finding in the result, with the same exit code semantics', { skip: !shares }, context => {
  const { work, command } = setup(context);
  const source = join(work, 'broken-source');
  mkdirSync(source);
  writeFileSync(join(source, 'package.json'), JSON.stringify({ name: 'broken', version: '1.0.0' }));
  const run = command('pick', source);
  const result = JSON.parse(run.stdout.trim().split('\n').pop() ?? '');
  assert.deepEqual(shares.problemsOf(result), []);
  assert.equal(result.outcome, 'FAIL', 'needs-fix is a finding, not an execution error');
  assert.equal(run.status, shares.exitCodeOf(result));
  assert.equal(run.status, 1);
});
