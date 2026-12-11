/*---
id: TC33
guid: e2968ef6-2d7c-455f-8739-fe49bd464ab9
verifies: [30a6c79f-d53c-465b-9187-8e06ef80c469]
---*/
// Target Test Case of REQ23: `kaal-changes verify standard wire` passes only when every change lies in a governed space and is a byte copy, with the same mode, of a file of the base, or a removal.
// RED at this PLAN: the command has no `verify standard` yet. It verifies through the public interface (the command as a consumer runs it) and reads no internals.
// The scenarios are those of Engineering's CHG44 (TC629), on two checked-out trees instead of a Git repository, with the governed space and the UNWIRE of the Owner's reading. Fixtures are built at run time. It runs no other Test Case.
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

// A base (main) and a head (the delivery): the head starts as a copy of the base, `edit` then changes it. `.github` is a governed space.
const MAIN: Record<string, string> = {
  '.github/.kaal/config/changes.conf': 'standard:wire, emergency\n',
  '.github/old.yml': 'old\n',
  'engineering/wiring/a.yml': 'name: a\n',
  'packages/x/other.txt': 'other\n',
  'docs/readme.md': 'docs\n',
};
function tree(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'wire-'));
  for (const [p, t] of Object.entries(files)) put(dir, p, t);
  return dir;
}
function world(edit: (head: string) => void, main: Record<string, string> = MAIN) {
  const base = tree(main); const head = tree(main);
  edit(head);
  return run('verify', 'standard', 'wire', '--base', base, '--head', head);
}

test('TC33: an exact copy of a file of the base into the space passes and names its source, and the source may be any file of main', () => {
  const r = world((h) => { put(h, '.github/workflows/a.yml', 'name: a\n'); put(h, '.github/o.txt', 'other\n'); });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.json.schema, 'kaal-shares/result@1'); assert.equal(r.json.outcome, 'PASS');
  assert.deepEqual(r.json.detail.copies, [{ path: '.github/o.txt', source: 'packages/x/other.txt' }, { path: '.github/workflows/a.yml', source: 'engineering/wiring/a.yml' }]);
});

test('TC33: a changed byte, a new file and a changed executable bit inside the space each FAIL and name the path, and a copy is not named as a failure', () => {
  const changed = world((h) => put(h, '.github/a.yml', 'name: a \n'));
  assert.equal(changed.code, 1); assert.equal(changed.json.outcome, 'FAIL'); assert.deepEqual(changed.json.detail.failed, ['.github/a.yml']);
  const added = world((h) => { put(h, '.github/a.yml', 'name: a\n'); put(h, '.github/new.yml', 'brand new\n'); });
  assert.equal(added.code, 1); assert.deepEqual(added.json.detail.failed, ['.github/new.yml']);
  const mode = world((h) => put(h, '.github/a.yml', 'name: a\n', 0o755));
  assert.equal(mode.code, 1); assert.deepEqual(mode.json.detail.failed, ['.github/a.yml']);
});

test('TC33: WIRE and UNWIRE may happen in one delivery: a rename passes and a removal inside the space is allowed and reported', () => {
  const unwire = world((h) => rmSync(join(h, '.github/old.yml')));
  assert.equal(unwire.code, 0, unwire.out);
  assert.deepEqual(unwire.json.detail.unwired, ['.github/old.yml']);
  const both = world((h) => { rmSync(join(h, '.github/old.yml')); put(h, '.github/a.yml', 'name: a\n'); });
  assert.equal(both.code, 0, both.out);
  assert.deepEqual(both.json.detail.unwired, ['.github/old.yml']); assert.equal(both.json.detail.copies.length, 1);
});

test('TC33: nothing outside the governed space may change: a copy, a change or a removal elsewhere FAILs and names the path', () => {
  const copy = world((h) => put(h, 'docs/copy.md', 'other\n'));
  assert.equal(copy.code, 1); assert.deepEqual(copy.json.detail.failed, ['docs/copy.md']);
  const edit = world((h) => put(h, 'docs/readme.md', 'changed\n'));
  assert.equal(edit.code, 1); assert.deepEqual(edit.json.detail.failed, ['docs/readme.md']);
  const del = world((h) => rmSync(join(h, 'docs/readme.md')));
  assert.equal(del.code, 1); assert.deepEqual(del.json.detail.failed, ['docs/readme.md']);
  const mixed = world((h) => { put(h, '.github/a.yml', 'name: a\n'); rmSync(join(h, 'packages/x/other.txt')); });
  assert.equal(mixed.code, 1); assert.deepEqual(mixed.json.detail.failed, ['packages/x/other.txt']);
});

test('TC33: a symlink or a submodule among the changes is UNKNOWN, never PASS', () => {
  const link = world((h) => { mkdirSync(join(h, '.github'), { recursive: true }); symlinkSync('../packages/x/other.txt', join(h, '.github/l')); });
  assert.equal(link.code, 2); assert.equal(link.json.outcome, 'UNKNOWN');
  const sub = world((h) => put(h, '.github/sub/.git', 'gitdir: ../../.git/modules/sub\n'));
  assert.equal(sub.code, 2); assert.equal(sub.json.outcome, 'UNKNOWN');
});

test('TC33: a base or a head that cannot be read is UNKNOWN, a misused call is ERROR, a delivery that changes nothing passes', () => {
  const head = tree(MAIN);
  const none = run('verify', 'standard', 'wire', '--base', join(tmpdir(), 'wire-does-not-exist'), '--head', head);
  assert.equal(none.code, 2); assert.equal(none.json.outcome, 'UNKNOWN');
  const wrong = run('verify', 'standard', 'wire', '--head', head);
  assert.equal(wrong.code, 3); assert.equal(wrong.json.execution, 'ERROR');
  assert.equal(world(() => {}).code, 0, 'nothing changed, nothing new');
});

test('TC33: a type or a template that has no verifier is UNKNOWN for a delivery, never PASS and never an error of the command', () => {
  const head = tree(MAIN); const base = tree(MAIN);
  for (const args of [['emergency'], ['standard', 'plan']]) {
    const r = run('verify', ...args, '--base', base, '--head', head);
    assert.equal(r.code, 2, args.join(' ')); assert.equal(r.json.outcome, 'UNKNOWN');
    assert.match(JSON.stringify(r.json.diagnostics), /no verifier/);
  }
});

test('TC33: retargeting an existing symlink is a change and is UNKNOWN, never PASS, inside or outside the space', () => {
  const main = { ...MAIN };
  for (const where of ['.github/l', 'docs/l']) {
    const make = (target: string) => { const d = tree(main); mkdirSync(dirname(join(d, where)), { recursive: true }); symlinkSync(target, join(d, where)); return d; };
    const r = run('verify', 'standard', 'wire', '--base', make('../docs/readme.md'), '--head', make('../packages/x/other.txt'));
    assert.equal(r.code, where.startsWith('.github') ? 2 : 1, where); assert.notEqual(r.json.outcome, 'PASS');
  }
  const same = (() => { const mk = () => { const d = tree(main); symlinkSync('../docs/readme.md', join(d, '.github/l')); return d; }; return run('verify', 'standard', 'wire', '--base', mk(), '--head', mk()); })();
  assert.equal(same.code, 0, 'an unchanged symlink is no change');
});
