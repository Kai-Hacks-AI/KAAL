/*---
id: TC10
guid: 18435501-f080-439f-8835-d05e3f9c432e
verifies: [0842a220-5dbb-42b7-8104-89d2b9e4e9c6]
---*/
// Change Case of CHG5 (dies with the Change): kaal-releases has a `status` command that gives every release under <root>/02-releases a status from the Change facts passed in: no targeting Change = not-started; targeting Changes not all delivered = open; all delivered = closed; a Change with an UNKNOWN verdict, or no input, = unknown (never closed). Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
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
const rel = (id: string) => `---\nid: ${id}\nguid: 00000000-0000-4000-8000-000000000000\nversion: ${id}\n---\n`;
const changes = (list: Array<{ id: string; release: string; delivered: string }>) => JSON.stringify({ changes: list });
function status(root: string, input?: string) {
  const args = [cli, 'status', '--root', root];
  if (input !== undefined) { const f = join(root, 'changes.json'); writeFileSync(f, input); args.push('--changes', f); }
  const r = spawnSync('node', args, { encoding: 'utf8' });
  return { code: r.status, out: r.stdout };
}
const root = () => pkg({ '02-releases/0/0/1/rc.0/release.md': rel('0.0.1-rc.0'), '02-releases/0/0/1/rc.1/release.md': rel('0.0.1-rc.1'), '02-releases/0/0/1/rc.2/release.md': rel('0.0.1-rc.2') });

test('not started, open and closed come from the two Tests', () => {
  const r = status(root(), changes([
    { id: 'CHG1', release: '0.0.1-rc.0', delivered: 'GREEN' },
    { id: 'CHG2', release: '0.0.1-rc.1', delivered: 'GREEN' },
    { id: 'CHG3', release: '0.0.1-rc.1', delivered: 'RED' },
  ]));
  assert.equal(r.code, 0);
  const d = JSON.parse(r.out).detail;
  const s = JSON.stringify(d);
  const by = (id: string) => /"(not-started|open|closed|unknown)"/.exec(s.slice(s.indexOf(`"${id}"`)))?.[1];
  assert.equal(by('0.0.1-rc.0'), 'closed');
  assert.equal(by('0.0.1-rc.1'), 'open');
  assert.equal(by('0.0.1-rc.2'), 'not-started');
});

test('an UNKNOWN verdict never makes a release closed', () => {
  const r = status(root(), changes([{ id: 'CHG1', release: '0.0.1-rc.0', delivered: 'UNKNOWN' }]));
  assert.doesNotMatch(r.out, /"closed"/);
  assert.match(r.out, /unknown/);
});

test('no Change input is UNKNOWN, and a release id that differs from its folder is UNKNOWN', () => {
  assert.equal(status(root()).code, 2);
  const bad = pkg({ '02-releases/0/0/1/rc.1/release.md': rel('0.0.1-rc.2') });
  assert.equal(status(bad, changes([])).code, 2);
});
