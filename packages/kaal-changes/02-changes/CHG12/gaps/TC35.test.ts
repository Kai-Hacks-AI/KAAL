/*---
id: TC35
guid: 07d754db-d0d6-4dbc-8f91-f6ad1cf04316
verifies: [90bd19f3-f078-4a7b-809b-f5a7f087fdf2]
---*/
// Change Test Case of CHG12: it verifies the delta of GAP2 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the command judges a WIRE against main, as it could not before.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '..', '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout, json: (() => { try { return JSON.parse(r.stdout); } catch { return undefined; } })() };
}
const meta = (id: string, guid: string, extra = '') => `---\nid: ${id}\nguid: ${guid}\n${extra}---\n`;
function put(root: string, f: string, text: string, mode = 0o644) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); chmodSync(join(root, f), mode); }

// A base (main) and a head (the delivery): the head starts as a copy of the base, `edit` then changes it.
const MAIN: Record<string, string> = { 'engineering/wiring/a.yml': 'name: a\n', 'packages/x/other.txt': 'other\n' };
function world(edit: (head: string) => void) {
  const base = mkdtempSync(join(tmpdir(), 'wire-base-')); const head = mkdtempSync(join(tmpdir(), 'wire-head-'));
  for (const [p, t] of Object.entries(MAIN)) { put(base, p, t); put(head, p, t); }
  edit(head);
  return run('verify', 'standard', 'wire', '--base', base, '--head', head);
}

test('TC35: a copy of a file of main passes and a file that main does not hold fails', () => {
  assert.equal(world((h) => put(h, '.github/a.yml', 'name: a\n')).code, 0);
  assert.equal(world((h) => put(h, '.github/new.yml', 'brand new\n')).code, 1);
});
