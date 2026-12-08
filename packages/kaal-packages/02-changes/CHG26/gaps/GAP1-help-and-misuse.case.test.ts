/*---
id: TC60
guid: 0f8a3d19-62c7-4e55-b1a4-7d2c9e5f6a30
verifies: [3b0f6c52-71a4-4e0d-8c19-6e2d9a7f4b11]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.ts';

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

test('TC60 verifies CHG26/GAP1: help is plain help, exit 0, no result, for the command and each subcommand', { skip: !shares }, context => {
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

test('TC60 verifies CHG26/GAP1: a wrong invocation is a conforming ERROR result, not a usage line', { skip: !shares }, context => {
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
