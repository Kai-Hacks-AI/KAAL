/*---
id: TC3
guid: c249c0e3-089c-49a9-bb02-1c819371e4ad
verifies: [97b60392-17d6-46c1-be3f-df40a0fcf612]
---*/
// Change Case of CHG2 (dies with the Change): the public command `kaal-releases record <package-dir> <version>` derives the Changes that point at a Release
// from their frontmatter `release:`, and fails on a pointer to a Release that does not exist. Imports nothing outside node:*. RED: the command does not exist yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'kaal-releases.js');

/** A fixture package: one Release 1.0.0 containing kaal-a@1.0.0, and the given Changes (id -> release pointer or none). */
function fixturePackage(changes: Record<string, string | undefined>, authorization?: string): string {
  const pkg = mkdtempSync(join(tmpdir(), 'rel-pkg-'));
  const rel = join(pkg, '02-releases', '1.0.0');
  mkdirSync(rel, { recursive: true });
  writeFileSync(join(rel, 'release.md'), '---\nid: REL1\nguid: 00000000-0000-4000-8000-000000000001\nversion: 1.0.0\ncontents: [kaal-a@1.0.0]\n---\n');
  if (authorization !== undefined) writeFileSync(join(rel, 'authorization.md'), authorization);
  for (const [id, pointer] of Object.entries(changes)) {
    mkdirSync(join(pkg, '02-changes', id), { recursive: true });
    writeFileSync(join(pkg, '02-changes', id, 'plan.md'), `---\nid: ${id}\nguid: 00000000-0000-4000-8000-0000000000${id.length}${id.charCodeAt(id.length - 1)}\n${pointer ? `release: ${pointer}\n` : ''}---\n`);
  }
  return pkg;
}
const authorization = (artifact: string) => `---\nid: AUTH1\nguid: 00000000-0000-4000-8000-000000000002\nartifact: ${artifact}\nintegrity: sha512-AAAA\nsourceRevision: 0123456789abcdef0123456789abcdef01234567\nauthorizedBy: Kai\nauthorizedAt: 2026-12-09\n---\n`;
function record(pkg: string) {
  const r = spawnSync('node', [cli, 'record', pkg, '1.0.0'], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined, err: r.stderr };
}
function assertContract(r: ReturnType<typeof record>, outcome: 'PASS' | 'FAIL' | 'UNKNOWN', exit: number) {
  assert.equal(r.status, exit, r.err);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.outcome, outcome);
}

test('GAP1: record derives the Changes that point at the Release; a Change without a pointer is not listed; a pointer to a missing Release FAILs', () => {
  const ok = record(fixturePackage({ CHG1: '1.0.0', CHG2: '1.0.0', CHG3: undefined }, authorization('kaal-a@1.0.0')));
  assertContract(ok, 'PASS', 0);
  assert.deepEqual([...ok.result.detail.changes].sort(), ['CHG1', 'CHG2']);
  const dangling = record(fixturePackage({ CHG1: '1.0.0', CHG4: '2.0.0' }, authorization('kaal-a@1.0.0')));
  assertContract(dangling, 'FAIL', 1);
  assert.match(JSON.stringify(dangling.result.detail.problems), /CHG4/, 'the Change that points at a missing Release is named');
});
