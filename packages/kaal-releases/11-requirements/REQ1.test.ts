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

const cli = join(import.meta.dirname, '..', 'dist', 'kaal-releases.js');

/** A fixture Release directory holding the given release.md, or none. */
function fixture(releaseMd: string | undefined): string {
  const dir = mkdtempSync(join(tmpdir(), 'rel-'));
  if (releaseMd !== undefined) writeFileSync(join(dir, 'release.md'), releaseMd);
  return dir;
}
const release = (version: string, contents: string[]) => `---\nid: REL1\nversion: ${version}\ncontents: [${contents.join(', ')}]\n---\n`;
function composition(dir: string) {
  const r = spawnSync('node', [cli, 'composition', dir], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout.trim() ? JSON.parse(r.stdout) : undefined, err: r.stderr };
}

test('TC1: a Release composition is well formed when it declares a version and deliverables with their own names and versions; an unreadable Release is UNKNOWN', () => {
  const independent = composition(fixture(release('0.0.1-rc.0', ['kaal-a@0.0.1-rc.0', 'kaal-b@2.3.0', 'installer.msi@10.1'])));
  assert.equal(independent.status, 0, 'independent versions and non-JS artifacts are valid: ' + independent.err);
  assert.equal(independent.out.well_formed, true);
  const twice = composition(fixture(release('1.0.0', ['kaal-a@1.0.0', 'kaal-a@1.1.0'])));
  assert.equal(twice.status, 1, twice.err);
  assert.match(JSON.stringify(twice.out), /kaal-a/, 'the doubled deliverable is named');
  const noVersion = composition(fixture(release('1.0.0', ['kaal-a', 'kaal-b@1.0.0'])));
  assert.equal(noVersion.status, 1, noVersion.err);
  assert.match(JSON.stringify(noVersion.out), /kaal-a/, 'the deliverable without a version is named');
  const unreadable = composition(fixture(undefined));
  assert.equal(unreadable.status, 2, unreadable.err);
  const noContents = composition(fixture(release('1.0.0', [])));
  assert.equal(noContents.status, 2, noContents.err);
  const noVer = composition(fixture('---\nid: REL1\ncontents: [kaal-a@1.0.0]\n---\n'));
  assert.equal(noVer.status, 2, noVer.err);
});
