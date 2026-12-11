/*---
id: TC1
guid: 31553b11-eabf-4f86-8609-a9e46c24311e
verifies: [14b9cae2-f49e-4687-b164-2aab92626f94]
---*/
// Permanent requirement Case: the What through the public command only. It stays when the architecture changes. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

/** A fixture Release directory holding the given release.md, or none. */
function fixture(releaseMd: string | undefined): string {
  const dir = mkdtempSync(join(tmpdir(), 'rel-'));
  if (releaseMd !== undefined) writeFileSync(join(dir, 'release.md'), releaseMd);
  return dir;
}
const release = (version: string, contents: string[]) => `---\nid: REL1\nversion: ${version}\ncontents: [${contents.join(', ')}]\n---\n`;
function composition(dir: string) {
  const r = spawnSync('node', [cli, 'composition', dir], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined, err: r.stderr };
}
/** The common contract of SHARES: the result envelope, its outcome and the exit code that goes with it (0 PASS, 1 FAIL, 2 UNKNOWN). */
function assertContract(r: ReturnType<typeof composition>, outcome: 'PASS' | 'FAIL' | 'UNKNOWN', exit: number) {
  assert.equal(r.status, exit, r.err);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.kind, 'deterministic');
  assert.equal(r.result.execution, 'COMPLETED');
  assert.equal(r.result.outcome, outcome);
  assert.ok(Array.isArray(r.result.diagnostics));
}

test('TC1: a Release composition is well formed when it declares a version and deliverables with their own names and versions; an unreadable Release is UNKNOWN; the result follows the SHARES contract', () => {
  const independent = composition(fixture(release('0.0.1-rc.0', ['kaal-a@0.0.1-rc.0', 'kaal-b@2.3.0', 'installer.msi@10.1'])));
  assertContract(independent, 'PASS', 0);
  assert.deepEqual(independent.result.detail.contents, [
    { name: 'kaal-a', version: '0.0.1-rc.0' },
    { name: 'kaal-b', version: '2.3.0' },
    { name: 'installer.msi', version: '10.1' },
  ]);
  const twice = composition(fixture(release('1.0.0', ['kaal-a@1.0.0', 'kaal-a@1.1.0'])));
  assertContract(twice, 'FAIL', 1);
  assert.match(JSON.stringify(twice.result.detail.problems), /kaal-a/, 'the doubled deliverable is named in the detail');
  const noVersion = composition(fixture(release('1.0.0', ['kaal-a', 'kaal-b@1.0.0'])));
  assertContract(noVersion, 'FAIL', 1);
  assert.match(JSON.stringify(noVersion.result.detail.problems), /kaal-a/, 'the deliverable without a version is named in the detail');
  assertContract(composition(fixture(undefined)), 'UNKNOWN', 2);
  assertContract(composition(fixture(release('1.0.0', []))), 'UNKNOWN', 2);
  assertContract(composition(fixture('---\nid: REL1\ncontents: [kaal-a@1.0.0]\n---\n')), 'UNKNOWN', 2);
});

test('TC1: help is common to every KAAL command and exits 0', () => {
  for (const word of ['help', '--help', '-h']) {
    const r = spawnSync('node', [cli, word], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /kaal-releases/);
    assert.match(r.stdout, /composition/);
  }
});
