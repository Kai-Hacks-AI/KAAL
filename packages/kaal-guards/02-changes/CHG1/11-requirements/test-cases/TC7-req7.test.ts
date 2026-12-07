/*---
id: TC7
guid: 9f2c3925-a5dd-4459-9a5c-58c912017b90
verifies: [75c7092b-311b-4bad-90af-9367215a5e7b]
---*/
// Pass criterion: help, -h, --help and no arguments, from an empty folder with no declaration, print the commands, the declaration and the facts-only rule, and exit with the SHARES PASS code.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { codes, declare, guards, point, workspace } from './support.ts';

test('standalone help', async () => {
  const empty = mkdtempSync(join(tmpdir(), 'kaal-guards-help-'));
  const { PASS } = await codes();
  for (const args of [['help'], ['-h'], ['--help'], []]) {
    const r = guards(args, empty);
    assert.notEqual(r.status, null, 'the package has a command');
    assert.equal(r.status, PASS, `exit of ${args.join(' ') || '(none)'}`);
    for (const word of ['register', 'trace', 'guards.json', 'protection point']) assert.ok(r.stdout.includes(word), `${word} is in the help`);
    assert.match(r.stdout, /without interpret|not interpret|never interpret/i);
  }
});
