/*---
id: TC1
guid: 31553b11-eabf-4f86-8609-a9e46c24311e
verifies: [14b9cae2-f49e-4687-b164-2aab92626f94]
---*/
// Permanent requirement Case: the What through the public command only. It stays when the architecture changes. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', 'dist', 'kaal-releases.js');

/** A fixture Release (release.md) and a packages directory holding one package.json per given name and version. */
function fixture(release: string | undefined, packages: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'rel-'));
  const rel = join(root, 'release');
  const pkgs = join(root, 'packages');
  mkdirSync(rel);
  mkdirSync(pkgs);
  if (release !== undefined) writeFileSync(join(rel, 'release.md'), release);
  for (const [name, version] of Object.entries(packages)) {
    mkdirSync(join(pkgs, name));
    writeFileSync(join(pkgs, name, 'package.json'), JSON.stringify({ name, version }));
  }
  return { rel, pkgs };
}
const release = (version: string, packages: string[]) => `---\nid: REL1\nversion: ${version}\npackages: [${packages.join(', ')}]\n---\n`;
function scope(f: { rel: string; pkgs: string }) {
  const r = spawnSync('node', [cli, 'scope', f.rel, f.pkgs], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout.trim() ? JSON.parse(r.stdout) : undefined, err: r.stderr };
}

test('TC1: a Release scope holds only when every listed package exists once at the Release version; an unreadable Release is UNKNOWN', () => {
  const holds = scope(fixture(release('0.0.1-rc.0', ['kaal-a', 'kaal-b']), { 'kaal-a': '0.0.1-rc.0', 'kaal-b': '0.0.1-rc.0' }));
  assert.equal(holds.status, 0, holds.err);
  assert.equal(holds.out.holds, true);
  const drift = scope(fixture(release('0.0.1-rc.0', ['kaal-a', 'kaal-b']), { 'kaal-a': '0.0.1-rc.0', 'kaal-b': '0.0.1' }));
  assert.equal(drift.status, 1, drift.err);
  assert.equal(drift.out.holds, false);
  assert.match(JSON.stringify(drift.out), /kaal-b/, 'the package off the Release version is named');
  const missing = scope(fixture(release('0.0.1-rc.0', ['kaal-a', 'kaal-gone']), { 'kaal-a': '0.0.1-rc.0' }));
  assert.equal(missing.status, 1, missing.err);
  assert.match(JSON.stringify(missing.out), /kaal-gone/, 'the missing package is named');
  const twice = scope(fixture(release('0.0.1-rc.0', ['kaal-a', 'kaal-a']), { 'kaal-a': '0.0.1-rc.0' }));
  assert.equal(twice.status, 1, twice.err);
  const unreadable = scope(fixture(undefined, {}));
  assert.equal(unreadable.status, 2, unreadable.err);
  const noPackages = scope(fixture(release('0.0.1-rc.0', []), {}));
  assert.equal(noPackages.status, 2, noPackages.err);
});
