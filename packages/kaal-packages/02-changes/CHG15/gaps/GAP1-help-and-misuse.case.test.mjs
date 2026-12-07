/*---
id: TC32
guid: 6eb947ff-fb90-4dcf-9a98-d8881aa5f65a
verifies: [754df91b-dcec-4886-ab46-929f50b2fbd8]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

// The contract belongs to SHARES: the library says what conforms and which exit code a result has. Without it this
// observation is UNKNOWN (the Case is skipped), never GREEN.
let shares;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}

const lastLine = text => text.trim().split('\n').pop();
const COMMANDS = ['pick', 'pack', 'ship', 'confirm'];

test('TC32 verifies CHG15/GAP1: help is answered with plain help, exit 0 and no result, for the command and each subcommand', { skip: !shares }, context => {
  const { command } = setup(context);
  for (const args of [['help'], ['--help'], ['-h'], ...COMMANDS.flatMap(name => [[name, 'help'], [name, '--help'], [name, '-h']])]) {
    const run = command(...args);
    assert.equal(run.status, 0, `${args.join(' ')} exits 0: ${run.stderr}`);
    assert.ok(run.stdout.trim().length > 0, `${args.join(' ')} prints help on stdout`);
    assert.equal(run.stderr, '', `${args.join(' ')} prints nothing on stderr`);
    let parsed;
    try {
      parsed = JSON.parse(lastLine(run.stdout));
    } catch {
      parsed = undefined;
    }
    assert.ok(!parsed || typeof parsed !== 'object' || parsed.schema === undefined, `${args.join(' ')} prints no result line`);
  }
  assert.match(command('--help').stdout, /pick/, 'the command help names its subcommands');
});

test('TC32 verifies CHG15/GAP1: a wrong invocation is a conforming ERROR result, not a usage line', { skip: !shares }, context => {
  const { command } = setup(context);
  for (const args of [[], ['bogus'], ['pick'], ['pack'], ['ship'], ['confirm'], ['pick', '--unknown']]) {
    const run = command(...args);
    const result = JSON.parse(lastLine(run.stdout));
    assert.deepEqual(shares.problemsOf(result), [], `${args.join(' ') || '(no arguments)'} prints a conforming result`);
    assert.equal(result.execution, 'ERROR', 'a misuse is ERROR');
    assert.ok(result.diagnostics.length > 0, 'the diagnostics say why');
    assert.equal(run.status, shares.exitCodeOf(result), 'the exit code is the one the library gives the result');
    assert.notEqual(run.status, 0);
  }
});
