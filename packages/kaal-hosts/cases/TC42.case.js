/*---
id: TC42
guid: 757cb402-6dd6-4016-9069-7c0910c733bb
verifies: [36bc0733-c9cd-4666-8c75-a70ea86e5377]
---*/
// REQ10, through the public library only. The Case is OS agnostic: it decides nothing by platform and makes links as directory links (junction on Windows, which needs no privilege).
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { appendLineOnce, ensureDirectory, packageResource, pathKind, placeTree, readText, realPath, relativeLink, resolveWorkspacePath, sameTree, withLock } from '@kaihacksai/kaal-hosts';
const folder = () => mkdtempSync(join(tmpdir(), 'hosts-files-'));
const code = (f) => { try {
    f();
}
catch (e) {
    return e.code;
} return undefined; };
test('TC42 verifies REQ10: a workspace path is resolved, misuse and a symbolic link are told apart', () => {
    const w = folder();
    mkdirSync(join(w, 'a'));
    symlinkSync(join(w, 'a'), join(w, 'link'), 'junction');
    assert.equal(realPath(resolveWorkspacePath(w, 'a/b.txt')), join(realPath(w), 'a', 'b.txt'));
    for (const bad of ['', 'a//b', './a', 'a/../b', 'node_modules/x', 'a/.git/x', 'a/b?c'])
        assert.equal(code(() => resolveWorkspacePath(w, bad)), 'INVALID_PATH', bad);
    assert.equal(code(() => resolveWorkspacePath(w, 'link/x')), 'SYMLINK_REFUSED');
});
test('TC42 verifies REQ10: pathKind names what is there without following links', () => {
    const w = folder();
    writeFileSync(join(w, 'f'), 'x');
    mkdirSync(join(w, 'd'));
    symlinkSync(join(w, 'd'), join(w, 'l'), 'junction');
    assert.deepEqual(['f', 'd', 'l', 'none'].map((n) => pathKind(join(w, n))), ['file', 'directory', 'symlink', 'absent']);
});
test('TC42 verifies REQ10: sameTree compares entries and contents', () => {
    const [a, b] = [folder(), folder()];
    for (const d of [a, b]) {
        mkdirSync(join(d, 'sub'));
        writeFileSync(join(d, 'sub', 'x'), 'same');
    }
    assert.equal(sameTree(a, b), true);
    writeFileSync(join(b, 'sub', 'x'), 'different');
    assert.equal(sameTree(a, b), false);
    writeFileSync(join(b, 'sub', 'x'), 'same');
    writeFileSync(join(b, 'extra'), '');
    assert.equal(sameTree(a, b), false);
});
test('TC42 verifies REQ10: placeTree places a tree atomically and leaves nothing behind when refused', () => {
    const [src, w] = [folder(), folder()];
    mkdirSync(join(src, 'd'));
    writeFileSync(join(src, 'd', 'x'), 'x');
    writeFileSync(join(src, 'y'), 'y');
    placeTree(src, join(w, 'out'));
    assert.equal(sameTree(src, join(w, 'out')), true);
    assert.equal(code(() => placeTree(src, join(w, 'out'))), 'TARGET_EXISTS');
    symlinkSync(join(src, 'd'), join(src, 'l'), 'junction');
    assert.equal(code(() => placeTree(src, join(w, 'other'))), 'UNSUPPORTED_ENTRY');
    assert.deepEqual(readdirSync(w), ['out']);
});
test('TC42 verifies REQ10: placeTree removes the parents it created when it fails after creating them', () => {
    const [src, w] = [folder(), folder()];
    writeFileSync(join(src, 'y'), 'y');
    // A name of 250 characters can be looked at, but not staged beside (the stage name is longer than any host allows), so the call fails after the missing parents exist.
    assert.throws(() => placeTree(src, join(w, 'new', 'deeper', 'x'.repeat(250))));
    assert.deepEqual(readdirSync(w), [], 'nothing is left behind, not even the parents it created');
    mkdirSync(join(w, 'kept'));
    assert.throws(() => placeTree(src, join(w, 'kept', 'new', 'x'.repeat(250))));
    assert.deepEqual(readdirSync(join(w, 'kept')), [], 'a parent that was already there stays, the ones created are removed');
    // Content this call did not place is never removed: a file already in a directory that was there stays, and so does the directory.
    writeFileSync(join(w, 'kept', 'mine'), 'mine');
    assert.throws(() => placeTree(src, join(w, 'kept', 'new', 'x'.repeat(250))));
    assert.equal(readText(join(w, 'kept', 'mine')), 'mine');
    assert.deepEqual(readdirSync(join(w, 'kept')), ['mine']);
});
test('TC42 verifies REQ10: readText returns the text, or the empty text when absent', () => {
    const w = folder();
    writeFileSync(join(w, 'f'), 'héllo\n');
    assert.equal(readText(join(w, 'f')), 'héllo\n');
    assert.equal(readText(join(w, 'none')), '');
});
test('TC42 verifies REQ10: appendLineOnce appends once and keeps the line ending and the mode', () => {
    const w = folder();
    const f = join(w, 'f');
    writeFileSync(f, 'a\r\nb\r\n');
    chmodSync(f, 0o640);
    const mode = statSync(f).mode;
    assert.equal(appendLineOnce(f, 'c'), true);
    assert.equal(readFileSync(f, 'utf8'), 'a\r\nb\r\nc\r\n');
    assert.equal(appendLineOnce(f, 'c'), false);
    assert.equal(readFileSync(f, 'utf8'), 'a\r\nb\r\nc\r\n');
    assert.equal(statSync(f).mode, mode);
    writeFileSync(join(w, 'g'), 'a\nb\n');
    appendLineOnce(join(w, 'g'), 'c');
    assert.equal(readFileSync(join(w, 'g'), 'utf8'), 'a\nb\nc\n');
});
test('TC42 verifies REQ10: withLock holds an exclusive lock, releases it on success and on failure, and refuses a held one', async () => {
    const f = join(folder(), 'f');
    let inner;
    assert.equal(await withLock(f, async () => { inner = await withLock(f, () => 'ran').then(() => 'ran', (e) => e.code); return 'done'; }), 'done');
    assert.equal(inner, 'LOCK_HELD');
    await assert.rejects(withLock(f, () => { throw new Error('boom'); }), /boom/);
    assert.equal(await withLock(f, () => 'again'), 'again');
});
test('TC42 verifies REQ10: relativeLink uses / on every host', () => {
    const w = folder();
    assert.equal(relativeLink(join(w, 'a', 'b'), join(w, 'c', 'd.txt')), '../../c/d.txt');
});
test('TC42 verifies REQ10: ensureDirectory makes parents and realPath resolves', () => {
    const w = folder();
    ensureDirectory(join(w, 'a', 'b', 'c'));
    ensureDirectory(join(w, 'a', 'b', 'c'));
    assert.equal(pathKind(join(w, 'a', 'b', 'c')), 'directory');
    assert.equal(realPath(join(w, 'a', '..', 'a')), join(realPath(w), 'a'));
});
test('TC42 verifies REQ10: packageResource finds a resource beside the module', () => {
    const w = folder();
    writeFileSync(join(w, 'res.txt'), 'r');
    assert.equal(realPath(packageResource(pathToFileURL(join(w, 'mod.js')).href, 'res.txt')), join(realPath(w), 'res.txt'));
});
