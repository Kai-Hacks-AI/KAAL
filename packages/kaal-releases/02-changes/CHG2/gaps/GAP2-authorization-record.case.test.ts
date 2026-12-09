/*---
id: TC4
guid: c5685870-8325-4fb9-8bcc-66674faeec88
verifies: [dd347e69-0f10-4841-b15c-bdec6b30824a]
---*/
// Change Case of CHG2 (dies with the Change): `release` reports the authorization of a Release. An absent authorization is UNKNOWN, never PASS; an authorization that names
// an artifact the Release does not contain FAILs; one that names a contained artifact is reported with its artifact and sourceRevision. Imports nothing outside node:*. RED: no `release` yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const REL_GUID = '7f3c0000-0000-4000-8000-000000000001';
const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'kaal-releases.js');

/** A fixture package: Release 1.0.0 at 02-releases/1/0/0 (guid REL_GUID) containing kaal-a@1.0.0, and the given Changes (id -> release guid or none). */
function fixturePackage(changes: Record<string, string | undefined>, authorization?: string): string {
  const pkg = mkdtempSync(join(tmpdir(), 'rel-pkg-'));
  const rel = join(pkg, '02-releases', '1', '0', '0');
  mkdirSync(rel, { recursive: true });
  writeFileSync(join(rel, 'release.md'), `---\nid: 1.0.0\nguid: ${REL_GUID}\nversion: 1.0.0\ndistTag: latest\nfirstPublication: false\ncontents: [kaal-a@1.0.0]\n---\n`);
  if (authorization !== undefined) writeFileSync(join(rel, 'authorization.md'), authorization);
  for (const [id, pointer] of Object.entries(changes)) {
    mkdirSync(join(pkg, '02-changes', id), { recursive: true });
    writeFileSync(join(pkg, '02-changes', id, 'plan.md'), `---\nid: ${id}\nguid: 00000000-0000-4000-8000-0000000000${id.length}${id.charCodeAt(id.length - 1)}\n${pointer ? `release: ${pointer}\n` : ''}---\n`);
  }
  return pkg;
}
const authorization = (artifact: string) => `---\nid: AUTH1\nguid: 00000000-0000-4000-8000-000000000002\nartifact: ${artifact}\nintegrity: sha512-AAAA\nsourceRevision: 0123456789abcdef0123456789abcdef01234567\nauthorizedBy: Kai\nauthorizedAt: 2026-12-09\n---\n`;
function release(pkg: string) {
  const r = spawnSync('node', [cli, 'release', pkg, '1.0.0'], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined, err: r.stderr };
}
function assertContract(r: ReturnType<typeof release>, outcome: 'PASS' | 'FAIL' | 'UNKNOWN', exit: number) {
  assert.equal(r.status, exit, r.err);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.outcome, outcome);
}

test('GAP2: release reports the authorization (artifact and sourceRevision); absent is UNKNOWN; an artifact outside the Release FAILs', () => {
  const ok = release(fixturePackage({ CHG1: REL_GUID }, authorization('kaal-a@1.0.0')));
  assertContract(ok, 'PASS', 0);
  assert.equal(ok.result.detail.authorization.artifact, 'kaal-a@1.0.0');
  assert.equal(ok.result.detail.authorization.sourceRevision, '0123456789abcdef0123456789abcdef01234567');
  assertContract(release(fixturePackage({ CHG1: REL_GUID })), 'UNKNOWN', 2);
  const other = release(fixturePackage({ CHG1: REL_GUID }, authorization('kaal-b@1.0.0')));
  assertContract(other, 'FAIL', 1);
  assert.match(JSON.stringify(other.result.detail.problems), /kaal-b/, 'the artifact the Release does not contain is named');
});
