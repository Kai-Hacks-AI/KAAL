/*---
id: TC33
guid: e2968ef6-2d7c-455f-8739-fe49bd464ab9
verifies: [30a6c79f-d53c-465b-9187-8e06ef80c469]
---*/
// Target Test Case of REQ23: `kaal-changes verify standard wire` passes only when the head adds or changes nothing but byte copies, with the same mode, of files of the base.
// RED at this PLAN: the command has no `verify standard` yet. It verifies through the public interface (the command as a consumer runs it) and reads no internals.
// The scenarios are those of Engineering's CHG44 (TC629), on two checked-out trees instead of a Git repository. Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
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

test('TC33: an exact copy of a file of the base passes and names its source', () => {
  const r = world((h) => put(h, '.github/workflows/a.yml', 'name: a\n'));
  assert.equal(r.code, 0, r.out);
  assert.equal(r.json.schema, 'kaal-shares/result@1'); assert.equal(r.json.outcome, 'PASS');
  assert.deepEqual(r.json.detail.copies, [{ path: '.github/workflows/a.yml', source: 'engineering/wiring/a.yml' }]);
});

test('TC33: the source may be any file of the base, not one folder', () => {
  const r = world((h) => put(h, '.github/o.txt', 'other\n'));
  assert.equal(r.code, 0, r.out);
  assert.equal(r.json.detail.copies[0].source, 'packages/x/other.txt');
});

test('TC33: a changed byte, a new file and a changed executable bit each FAIL and name the path, and a copy is not named as a failure', () => {
  const changed = world((h) => put(h, '.github/a.yml', 'name: a \n'));
  assert.equal(changed.code, 1); assert.equal(changed.json.outcome, 'FAIL'); assert.deepEqual(changed.json.detail.failed, ['.github/a.yml']);
  const added = world((h) => { put(h, '.github/a.yml', 'name: a\n'); put(h, '.github/new.yml', 'brand new\n'); });
  assert.equal(added.code, 1); assert.deepEqual(added.json.detail.failed, ['.github/new.yml']);
  const mode = world((h) => put(h, '.github/a.yml', 'name: a\n', 0o755));
  assert.equal(mode.code, 1); assert.deepEqual(mode.json.detail.failed, ['.github/a.yml']);
});

test('TC33: a rename of a file of the base passes, and a deletion is reported and does not fail', () => {
  const moved = world((h) => { rmSync(join(h, 'packages/x/other.txt')); put(h, '.github/moved.txt', 'other\n'); });
  assert.equal(moved.code, 0, moved.out);
  assert.deepEqual(moved.json.detail.deleted, ['packages/x/other.txt']);
});

test('TC33: a symlink or a submodule among the changes is UNKNOWN, never PASS', () => {
  const link = world((h) => { mkdirSync(join(h, '.github'), { recursive: true }); symlinkSync('../packages/x/other.txt', join(h, '.github/l')); });
  assert.equal(link.code, 2); assert.equal(link.json.outcome, 'UNKNOWN');
  const sub = world((h) => put(h, 'vendor/sub/.git', 'gitdir: ../../.git/modules/sub\n'));
  assert.equal(sub.code, 2); assert.equal(sub.json.outcome, 'UNKNOWN');
});

test('TC33: a base or a head that cannot be read is UNKNOWN, a misused call is ERROR, a delivery that changes nothing passes', () => {
  const head = mkdtempSync(join(tmpdir(), 'wire-head-'));
  const none = run('verify', 'standard', 'wire', '--base', join(tmpdir(), 'wire-does-not-exist'), '--head', head);
  assert.equal(none.code, 2); assert.equal(none.json.outcome, 'UNKNOWN');
  const wrong = run('verify', 'standard', 'wire', '--head', head);
  assert.equal(wrong.code, 3); assert.equal(wrong.json.execution, 'ERROR');
  assert.equal(world(() => {}).code, 0, 'nothing changed, nothing new');
});
