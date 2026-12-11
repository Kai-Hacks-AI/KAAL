/*---
id: TC10
guid: 18435501-f080-439f-8835-d05e3f9c432e
verifies: [0842a220-5dbb-42b7-8104-89d2b9e4e9c6]
---*/
// Change Case of CHG5 (dies with the Change): kaal-releases has a `status` command that gives every release object (kind release, id REL<n>, found wherever <root>/02-releases keeps it) a status from the Change facts passed in: no targeting Change = not-started; targeting Changes not all delivered = open; all delivered = closed; a Change with an UNKNOWN verdict, or no input, an incomplete inventory or a duplicate id = unknown (never closed); the answer is detail.releases. Imports nothing outside node:*. RED until the DO.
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
const rel = (id: string, version = '0.0.1-rc.0') => `---\nid: ${id}\nkind: release\nguid: 00000000-0000-4000-8000-000000000000\nversion: ${version}\n---\n`;
const changes = (list: Array<{ id: string; release: string; delivered: string }>) => JSON.stringify({ changes: list });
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
    { id: 'CHG1', release: 'REL1', delivered: 'GREEN' },
    { id: 'CHG2', release: 'REL2', delivered: 'GREEN' },
    { id: 'CHG3', release: 'REL2', delivered: 'RED' },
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
  const r = status(root(), changes([{ id: 'CHG1', release: 'REL1', delivered: 'UNKNOWN' }]));
  assert.equal(releases(r.out).REL1.status, 'unknown');
});

test('no Change input, a duplicate id and an incomplete inventory are UNKNOWN, never a pass', () => {
  assert.equal(status(root()).code, 2);
  const dup = pkg({ '02-releases/a/release.md': rel('REL1'), '02-releases/b/release.md': rel('REL1', '0.0.1-rc.1') });
  assert.equal(status(dup, changes([])).code, 2);
  const linked = root();
  symlinkSync(tmpdir(), join(linked, '02-releases', 'linked'), 'dir');
  assert.equal(status(linked, changes([])).code, 2);
});
