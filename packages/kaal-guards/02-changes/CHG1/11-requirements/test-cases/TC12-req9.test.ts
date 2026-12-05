/*---
id: TC12
guid: a93da8ab-c24a-40a0-8653-8c6b538584c2
verifies: [61c63be1-93df-4c99-bfea-ba9789b67114]
---*/
// Pass criterion: help, -h, --help and no arguments, run from an empty folder with no declaration, print the command, the declaration, the result contract and the interpretation rule, and exit with the SHARES PASS code.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { bin, codes } from './support.ts';

test('standalone help', async () => {
  const entry = bin();
  assert.ok(entry && existsSync(entry), 'the package has a command');
  const empty = mkdtempSync(join(tmpdir(), 'kaal-guards-help-'));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  for (const args of [['help'], ['-h'], ['--help'], []]) {
    const r = spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8', env, cwd: empty });
    assert.equal(r.status, (await codes()).PASS, `exit of ${args.join(' ') || '(none)'}`);
    for (const word of ['protect', 'guards.json', 'subject', 'kind', 'kaal-shares/result@1']) assert.ok(r.stdout.includes(word), `${word} is in the help`);
    assert.match(r.stdout, /without interpret|not interpret|never interpret/i);
  }
});
