/*---
id: TC766
guid: 927a253f-3628-46e4-8e7e-46bf92e83dbc
verifies: [c14ab357-54c1-4ddf-ae13-4f37d79b825d]
---*/
// Change Case of CHG14 (dies with the Change): a result larger than 64 KiB read through a pipe arrives whole and parses. Runs the built command with stdout as a pipe. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

test('a route result over 64 KiB read through a pipe arrives whole and parses', () => {
  const root = mkdtempSync(join(tmpdir(), 'drain-'));
  mkdirSync(dirname(join(root, 'a/.kaal/config/release.conf')), { recursive: true });
  writeFileSync(join(root, 'a/.kaal/config/release.conf'), 'any -> wire/* -> main\n');
  const paths = Array.from({ length: 700 }, (_, i) => `a/dir${i}/file-with-a-long-name-${i}.md`);
  // Read the way route-line.sh does: command substitution in a shell.
  const r = spawnSync('sh', ['-c', 'out=$(node "$@"); printf %s "$out"', 'sh', cli, 'route', '--root', root, '--from', 'wire/x', '--into', 'main', ...paths], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout), 'the whole result must parse, not stop at the buffer size');
  assert.ok(Buffer.byteLength(r.stdout) > 65536, 'the fixture makes a result over 64 KiB');
});
