/*---
id: TC10
guid: 18435501-f080-439f-8835-d05e3f9c432e
verifies: [0842a220-5dbb-42b7-8104-89d2b9e4e9c6]
---*/
// Change Case of CHG5 (dies with the Change): kaal-releases has a `status` command that gives every release object (kind release, found by frontmatter wherever <root>/02-releases keeps it; a pointer is its guid, never its REL<n> id) a status from the Change facts passed in: no targeting Change = not-started; targeting Changes not all delivered = open; all delivered = closed; a Change with an UNKNOWN verdict, or no input, an incomplete inventory, a duplicate guid, or a Change list without `complete: true` = unknown (never not-started or closed); the answer is detail.releases. Imports nothing outside node:*. Green since the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'status-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const guidOf = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const rel = (id: string, version = '0.0.1-rc.0', guid = guidOf(Number(id.replace(/\D/g, '')) || 9)) => `---\nid: ${id}\nkind: release\nguid: ${guid}\nversion: ${version}\n---\n`;
const changes = (list: Array<{ id: string; release: string; delivered: string }>, complete = true) => JSON.stringify({ complete, changes: list });
function status(root: string, input?: string) {
  const args = [cli, 'status', '--root', root];
  if (input !== undefined) { const f = join(root, 'changes.json'); writeFileSync(f, input); args.push('--changes', f); }
  const r = spawnSync('node', args, { encoding: 'utf8' });
  return { code: r.status, out: r.stdout };
}
// The paths are deliberately unrelated to the ids: identity is the REL<n> in the record, never the place.
const root = () => pkg({ '02-releases/a/release.md': rel('REL1', '0.0.1-rc.0'), '02-releases/b/c/release.md': rel('REL2', '0.0.1-rc.1'), '02-releases/d/release.md': rel('REL3', '0.0.1-rc.2') });
const releases = (out: string): Record<string, { status: string; changes: string[] }> =>
  Object.fromEntries((JSON.parse(out).detail.releases as Array<{ id: string; status: string; changes: string[] }>).map((o) => [o.id, o]));

test('not started, open and closed come from the two Tests', () => {
  const r = status(root(), changes([
    { id: 'CHG1', release: guidOf(1), delivered: 'GREEN' },
    { id: 'CHG2', release: guidOf(2), delivered: 'GREEN' },
    { id: 'CHG3', release: guidOf(2), delivered: 'RED' },
    { id: 'CHG4', release: 'another-capability:7', delivered: 'GREEN' },
  ]));
  assert.equal(r.code, 0);
  const o = releases(r.out);
  assert.equal(o.REL1.status, 'closed');
  assert.equal(o.REL2.status, 'open');
  assert.deepEqual(o.REL2.changes.sort(), ['CHG2', 'CHG3']);
  assert.equal(o.REL3.status, 'not-started');
});

test('an UNKNOWN verdict never makes a release closed', () => {
  const r = status(root(), changes([{ id: 'CHG1', release: guidOf(1), delivered: 'UNKNOWN' }]));
  assert.equal(releases(r.out).REL1.status, 'unknown');
});

test('no Change input, a duplicate guid and an incomplete inventory are UNKNOWN, never a pass', () => {
  assert.equal(status(root()).code, 2);
  const dup = pkg({ '02-releases/a/release.md': rel('REL1'), '02-releases/b/release.md': rel('REL2', '0.0.1-rc.1', guidOf(1)) });
  assert.equal(status(dup, changes([])).code, 2);
  const linked = root();
  symlinkSync(tmpdir(), join(linked, '02-releases', 'linked'), 'dir');
  assert.equal(status(linked, changes([])).code, 2);
});

test('a Change list without the completeness contract never gives not-started or closed', () => {
  // A complete empty list is a real finding: nothing targets any release.
  const empty = status(root(), changes([]));
  assert.equal(empty.code, 0);
  assert.equal(releases(empty.out).REL1.status, 'not-started');
  // The same empty list without `complete: true` is missing evidence, not an empty inventory.
  const missing = status(root(), changes([], false));
  assert.equal(missing.code, 2);
  assert.equal(releases(missing.out).REL1.status, 'unknown');
  // All known Changes delivered but the inventory not complete: unknown, never closed; a known RED one still makes it open.
  const partial = status(root(), changes([{ id: 'CHG1', release: guidOf(1), delivered: 'GREEN' }, { id: 'CHG2', release: guidOf(2), delivered: 'RED' }], false));
  const o = releases(partial.out);
  assert.equal(o.REL1.status, 'unknown');
  assert.equal(o.REL2.status, 'open');
  assert.equal(partial.code, 2);
});

test('a pointer is the release guid: changing the release id does not break the reference', () => {
  const facts = changes([{ id: 'CHG1', release: guidOf(1), delivered: 'GREEN' }]);
  assert.equal(releases(status(root(), facts).out).REL1.status, 'closed');
  // The same release renumbered (id changed, guid and place unchanged) is still the one the Change points at.
  const renumbered = pkg({ '02-releases/a/release.md': rel('REL7', '0.0.1-rc.0', guidOf(1)), '02-releases/b/c/release.md': rel('REL2', '0.0.1-rc.1') });
  const r = status(renumbered, facts);
  assert.equal(releases(r.out).REL7.status, 'closed');
  // A pointer written as the old REL<n> narrative id resolves to nothing: the release stays not started.
  const byId = status(root(), changes([{ id: 'CHG1', release: 'REL1', delivered: 'GREEN' }]));
  assert.equal(releases(byId.out).REL1.status, 'not-started');
});
