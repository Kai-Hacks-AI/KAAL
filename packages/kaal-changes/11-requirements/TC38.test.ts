/*---
id: TC38
guid: 612fe6da-21ce-44d3-b477-21197a861ad4
verifies: [bba6792f-d018-4a16-ad40-8cea2df58237]
---*/
// Target Test Case of REQ25: `kaal-changes verify standard sync` passes only when every path the SYNC changes ends up exactly as on main.
// RED at this PLAN: the command has no `verify standard sync` yet. It verifies through the public interface (the command as a consumer runs it) and reads no internals. Fixtures are built at run time. It runs no other Test Case.
import assert from 'node:assert/strict';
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
function put(root: string, f: string, text: string, mode = 0o644) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); chmodSync(join(root, f), mode); }
function tree(files: Record<string, string>) { const d = mkdtempSync(join(tmpdir(), 'sync-')); for (const [p, t] of Object.entries(files)) put(d, p, t); return d; }

// Main is ahead of the collector: a.txt changed, b.txt new, c.txt gone; the collector holds own.txt, which main never had. The collector (base) is what the SYNC starts from.
const MAIN = { 'a.txt': 'a2\n', 'b.txt': 'b\n', 'keep.txt': 'k\n' };
const BASE = { 'a.txt': 'a1\n', 'c.txt': 'c\n', 'keep.txt': 'k\n', 'own.txt': 'collector only\n' };
// The common ancestor: what the collector and main last shared (it held c.txt, which main deleted since, and not own.txt, which the collector added).
const ANCESTOR = { 'a.txt': 'a0\n', 'c.txt': 'c\n', 'keep.txt': 'k\n' };
function world(edit: (head: string) => void, ancestor = true) {
  const head = tree(BASE); edit(head);
  return run('verify', 'standard', 'sync', '--base', tree(BASE), '--head', head, '--main', tree(MAIN), ...(ancestor ? ['--ancestor', tree(ANCESTOR)] : []));
}
const sync = (h: string) => { put(h, 'a.txt', 'a2\n'); put(h, 'b.txt', 'b\n'); rmSync(join(h, 'c.txt')); };

test('TC38: a SYNC that brings changed, new and removed paths exactly as main has them passes and names them mirrored', () => {
  const r = world(sync);
  assert.equal(r.code, 0, r.out); assert.equal(r.json.schema, 'kaal-shares/result@1'); assert.equal(r.json.outcome, 'PASS');
  assert.deepEqual([...r.json.detail.mirrored].sort(), ['a.txt', 'b.txt', 'c.txt']);
});

test('TC38: a SYNC may leave a path untouched, and a SYNC that changes nothing passes', () => {
  assert.equal(world((h) => put(h, 'a.txt', 'a2\n')).code, 0);
  assert.equal(world(() => {}).code, 0);
});

test('TC38: a changed path that differs from main FAILs and names it: other bytes, another executable bit, or new content main does not hold', () => {
  const bytes = world((h) => { sync(h); put(h, 'a.txt', 'a2 \n'); });
  assert.equal(bytes.code, 1); assert.equal(bytes.json.outcome, 'FAIL'); assert.deepEqual(bytes.json.detail.failed, ['a.txt']);
  const mode = world((h) => { sync(h); put(h, 'b.txt', 'b\n', 0o755); });
  assert.equal(mode.code, 1); assert.deepEqual(mode.json.detail.failed, ['b.txt']);
  const added = world((h) => { sync(h); put(h, 'new.txt', 'nobody has this\n'); });
  assert.equal(added.code, 1); assert.deepEqual(added.json.detail.failed, ['new.txt']);
});

test('TC38: a path edited to what main does not have, or removed where main still has it, FAILs; a removal is the incoming deletion of main only when the ancestor held the path', () => {
  const edit = world((h) => { sync(h); put(h, 'own.txt', 'edited\n'); });
  assert.equal(edit.code, 1); assert.deepEqual(edit.json.detail.failed, ['own.txt']);
  const del = world((h) => { sync(h); rmSync(join(h, 'own.txt')); });
  assert.equal(del.code, 1, 'own.txt is content only the collector holds: removing it is independent work, not an incoming deletion of main'); assert.deepEqual(del.json.detail.failed, ['own.txt']);
  const gone = world((h) => { sync(h); rmSync(join(h, 'keep.txt')); });
  assert.equal(gone.code, 1); assert.deepEqual(gone.json.detail.failed, ['keep.txt']);
});

test('TC38: a symlink among the changed paths, a retargeted one included, is UNKNOWN, never PASS; an unchanged one is no change', () => {
  const mk = (target: string) => { const d = tree(BASE); symlinkSync(target, join(d, 'l')); return d; };
  const main = tree(MAIN); symlinkSync('a.txt', join(main, 'l'));
  const added = run('verify', 'standard', 'sync', '--base', tree(BASE), '--head', mk('a.txt'), '--main', main);
  assert.equal(added.code, 2); assert.equal(added.json.outcome, 'UNKNOWN');
  const retarget = run('verify', 'standard', 'sync', '--base', mk('a.txt'), '--head', mk('b.txt'), '--main', main);
  assert.equal(retarget.code, 2);
  const same = run('verify', 'standard', 'sync', '--base', mk('a.txt'), '--head', mk('a.txt'), '--main', main);
  assert.equal(same.code, 0, same.out);
});

test('TC38: a tree that cannot be read is UNKNOWN, a misused call is ERROR', () => {
  const none = run('verify', 'standard', 'sync', '--base', join(tmpdir(), 'sync-does-not-exist'), '--head', tree(BASE), '--main', tree(MAIN));
  assert.equal(none.code, 2); assert.equal(none.json.outcome, 'UNKNOWN');
  const wrong = run('verify', 'standard', 'sync', '--base', tree(BASE), '--head', tree(BASE));
  assert.equal(wrong.code, 3); assert.equal(wrong.json.execution, 'ERROR');
});

test('TC38: a conflict resolved by combining both sides FAILs and names every such path (the real case of #4844: a command document and a requirements index)', () => {
  const main = tree({ 'command.md': 'main text\n', 'requirements.md': '- REQ1\n- REQ2\n' });
  const base = tree({ 'command.md': 'collector text\n', 'requirements.md': '- REQ1\n- REQ20\n' });
  const head = tree({ 'command.md': 'main text\ncollector text\n', 'requirements.md': '- REQ1\n- REQ2\n- REQ20\n' });
  const r = run('verify', 'standard', 'sync', '--base', base, '--head', head, '--main', main);
  assert.equal(r.code, 1, r.out); assert.deepEqual([...r.json.detail.failed].sort(), ['command.md', 'requirements.md']);
  const taken = tree({ 'command.md': 'main text\n', 'requirements.md': '- REQ1\n- REQ2\n' });
  assert.equal(run('verify', 'standard', 'sync', '--base', base, '--head', taken, '--main', main).code, 0, 'taking main\'s version is a pure SYNC');
});

test('TC38: a removal with no ancestor given is UNKNOWN, never PASS, and a SYNC with no removal needs none', () => {
  const noAncestor = world(sync, false);
  assert.equal(noAncestor.code, 2, noAncestor.out); assert.equal(noAncestor.json.outcome, 'UNKNOWN');
  assert.equal(world((h) => put(h, 'a.txt', 'a2\n'), false).code, 0);
});
