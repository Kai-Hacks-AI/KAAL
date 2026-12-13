/*---
id: TC37
guid: 6ace9f71-a38c-4e7d-9d1c-ef5407eb78b2
verifies: [238548a8-18d5-41c7-b049-02e49d9a89d1]
---*/
// The command answers help, --help and -h with text on stdout and exit 0 (REQ16). The text is not judged beyond the two names it must carry.
// RED at PLAN: the command treats help as wrong usage (CHG9).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');

for (const form of ['help', '--help', '-h']) {
  test(`TC37: ${form}`, () => {
    const run = spawnSync(process.execPath, [script, form], { encoding: 'utf8' });
    assert.equal(run.status, 0, 'exit 0');
    assert.ok(run.stdout.trim().length > 0, 'help is on stdout');
    assert.equal(run.stderr, '', 'nothing on stderr');
    assert.match(run.stdout, /kaal-plans/);
    assert.match(run.stdout, /kaal-shares/);
  });
}
