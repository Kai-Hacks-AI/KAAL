/*---
id: TC21
guid: 718b7102-7a7f-4c2a-a44a-054be283a07e
verifies: [f4b85802-acef-4d87-a829-9be32d02e395]
---*/
// Target Test Case of REQ17: the package keeps a release readiness record that names its version and claims no publication.
// RED at this PLAN: the record does not exist yet. It reads the package as a consumer would and runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const pkgRoot = join(import.meta.dirname, '..');

test('TC21: the release readiness record exists with an id and a guid and names the version of package.json', () => {
  const file = join(pkgRoot, '14-operations', 'release-readiness.md');
  assert.ok(existsSync(file), '14-operations/release-readiness.md exists');
  const text = readFileSync(file, 'utf8');
  assert.match(text, /^---\r?\nid: .+\r?\nguid: [0-9a-f-]{36}\r?\n---/, 'it has an id and a guid');
  const version = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8')).version;
  assert.ok(text.includes(version), `it names the next version ${version}`);
});

test('TC21: the record claims no publication that has not happened', () => {
  const file = join(pkgRoot, '14-operations', 'release-readiness.md');
  assert.ok(existsSync(file));
  assert.doesNotMatch(readFileSync(file, 'utf8'), /\bis published\b|\bwas published\b|\bhas been published\b/i);
});
