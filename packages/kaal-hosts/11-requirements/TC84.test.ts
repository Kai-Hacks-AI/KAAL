/*---
id: TC84
guid: 535a23c3-d4d5-47a5-a2bc-184d17378113
verifies: [d262c431-1be3-46c9-bd0c-42335c11dd64]
hosts:
  abstraction: os
target: [real]
---*/
// REQ16, archives, through the public library only: listing without extracting, one-pass extraction into an empty folder, and refusal of every hostile entry with nothing written. Each hostile archive is built byte by byte by the Case.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { extractArchive, listArchive, makeTempDir, removeTree } from '@kaihacksai/kaal-hosts';
import type { Refusal } from '@kaihacksai/kaal-hosts';
import { tarball, type Spec } from './fixtures-archive/tar.ts';

const win = process.platform === 'win32';
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const work = (t: TestContext): string => { const r = makeTempDir('hosts-tc84-'); const path = (r.detail as { path: string }).path; t.after(() => removeTree(path)); return path; };
// An archive, an empty target folder inside a sentinel parent, so that anything that escaped lands where the Case can see it.
function setup(t: TestContext, specs: Spec[]) {
  const root = work(t);
  const file = join(root, 'a.tgz'); writeFileSync(file, tarball(specs));
  const parent = join(root, 'parent'); const folder = join(parent, 'out'); mkdirSync(folder, { recursive: true });
  return { root, file, parent, folder };
}
const nothingEscaped = (s: { root: string; parent: string; folder: string }) => {
  assert.deepEqual(readdirSync(s.folder), [], 'the target folder holds nothing');
  assert.deepEqual(readdirSync(s.parent), ['out'], 'nothing landed beside the target folder');
  assert.deepEqual(readdirSync(s.root).sort(), ['a.tgz', 'parent'], 'nothing landed beside the parent');
};

const sample: Spec[] = [
  { path: 'package/' }, { path: 'package/package.json', data: '{"name":"x"}' },
  { path: 'package/bin/' }, { path: 'package/bin/run', data: '#!/bin/sh\n', mode: 0o755 },
  { path: 'package/link', type: '2', linkTarget: 'package.json' }, { path: 'package/hard', type: '1', linkTarget: 'package/package.json' },
  { path: 'package/fifo', type: '3' },
];

test('TC84 verifies REQ16: listArchive reports path, kind and size, and shows links and special entries without extracting', (t) => {
  const s = setup(t, sample);
  const r = listArchive(s.file);
  assert.equal(r.outcome, 'PASS');
  const e = (r.detail as { entries: { path: string; kind: string; size: number; linkType?: string; linkTarget?: string }[] }).entries;
  const by = Object.fromEntries(e.map((x) => [x.path, x]));
  assert.deepEqual([by['package/'].kind, by['package/package.json'].kind, by['package/package.json'].size], ['folder', 'file', 12]);
  assert.deepEqual([by['package/link'].kind, by['package/link'].linkType, by['package/link'].linkTarget], ['link', 'symbolic', 'package.json']);
  assert.deepEqual([by['package/hard'].kind, by['package/hard'].linkType], ['link', 'hard']);
  assert.equal(by['package/fifo'].kind, 'other');
  nothingEscaped(s);
});

test('TC84 verifies REQ16: a PAX long path and a ustar prefix are read, so a long path is not mistaken for another', (t) => {
  const long = `package/${'d'.repeat(120)}/file.txt`;
  const paxRecord = (k: string, v: string) => { const body = ` ${k}=${v}\n`; let len = body.length + 1; while (String(len).length + body.length !== len) len = String(len).length + body.length; return `${len}${body}`; };
  const s = setup(t, [{ path: 'PaxHeader', type: 'x', data: paxRecord('path', long) }, { path: 'short', data: 'long one' }]);
  const r = listArchive(s.file);
  assert.equal(r.outcome, 'PASS');
  assert.deepEqual((r.detail as { entries: { path: string }[] }).entries.map((x) => x.path), [long]);
});

test('TC84 verifies REQ16: extractArchive extracts files and folders once into an empty folder, keeps the executable bit, and reports what it wrote', (t) => {
  const s = setup(t, [{ path: './' }, { path: 'package/' }, { path: 'package/package.json', data: '{"name":"x"}' }, { path: 'package/bin/run', data: '#!/bin/sh\n', mode: 0o4755 }, { path: 'package/empty/' }]);
  const r = extractArchive(s.file, s.folder);
  assert.equal(r.outcome, 'PASS', JSON.stringify(r));
  assert.equal(readFileSync(join(s.folder, 'package', 'package.json'), 'utf8'), '{"name":"x"}');
  assert.ok(statSync(join(s.folder, 'package', 'empty')).isDirectory());
  if (!win) { const mode = statSync(join(s.folder, 'package', 'bin', 'run')).mode & 0o7777; assert.equal(mode, 0o755, 'executable kept, setuid dropped'); }
  const written = (r.detail as { written: { path: string; kind: string }[] }).written.map((w) => w.path).sort();
  assert.deepEqual(written, ['package', 'package/bin/run', 'package/empty', 'package/package.json']);
  assert.deepEqual(readdirSync(s.parent), ['out']);
});

test('TC84 verifies REQ16: extractArchive extracts only into an existing empty folder', (t) => {
  const s = setup(t, [{ path: 'a.txt', data: 'a' }]);
  writeFileSync(join(s.folder, 'already'), 'x');
  const busy = extractArchive(s.file, s.folder);
  assert.deepEqual([busy.outcome, ...codes(busy)], ['FAIL', 'folder-not-empty']);
  assert.equal(existsSync(join(s.folder, 'a.txt')), false);
  const absent = extractArchive(s.file, join(s.root, 'nope'));
  assert.deepEqual([absent.outcome, ...codes(absent)], ['FAIL', 'folder-absent']);
});

// Each hostile entry: nothing is written anywhere, and the result names what was refused.
const hostile: [string, Spec[], string][] = [
  ['a `..` part', [{ path: 'ok.txt', data: 'ok' }, { path: '../escape.txt', data: 'x' }], 'unsafe-path'],
  ['a `..` part in the middle', [{ path: 'package/../../escape.txt', data: 'x' }], 'unsafe-path'],
  ['an absolute path', [{ path: '/tmp/hosts-escape.txt', data: 'x' }], 'unsafe-path'],
  ['a Windows absolute path', [{ path: 'C:\\hosts-escape.txt', data: 'x' }], 'unsafe-path'],
  ['a drive letter', [{ path: 'C:escape.txt', data: 'x' }], 'unsafe-path'],
  ['a backslash path', [{ path: '..\\escape.txt', data: 'x' }], 'unsafe-path'],
  ['a symbolic link that leaves the folder', [{ path: 'link', type: '2', linkTarget: '../outside' }], 'link-entry'],
  ['a symbolic link that stays inside', [{ path: 'a.txt', data: 'a' }, { path: 'link', type: '2', linkTarget: 'a.txt' }], 'link-entry'],
  ['a hard link', [{ path: 'a.txt', data: 'a' }, { path: 'hard', type: '1', linkTarget: 'a.txt' }], 'link-entry'],
  ['a FIFO', [{ path: 'pipe', type: '3' }], 'special-entry'],
  ['a file written through a link made earlier in the same archive', [{ path: 'link', type: '2', linkTarget: '..' }, { path: 'link/escape.txt', data: 'x' }], 'link-entry'],
  ['a path under a file the archive made', [{ path: 'a', data: 'a' }, { path: 'a/b', data: 'b' }], 'conflicting-entries'],
];
for (const [name, specs, code] of hostile) {
  test(`TC84 verifies REQ16: extractArchive refuses ${name}, names the refusal, and writes nothing`, (t) => {
    const s = setup(t, specs);
    const r = extractArchive(s.file, s.folder);
    assert.equal(r.outcome, 'FAIL', JSON.stringify(r));
    assert.ok(codes(r).includes(code), `refused as ${code}: ${codes(r)}`);
    const d = r.detail as { refused: Refusal[]; written: unknown[] };
    assert.ok(d.refused.length > 0 && d.refused.every((x) => x.path && x.reason));
    assert.deepEqual(d.written, []);
    nothingEscaped(s);
    assert.equal(existsSync(join(s.root, 'escape.txt')), false);
    assert.equal(existsSync(join(s.parent, 'escape.txt')), false);
  });
}

test('TC84 verifies REQ16: an archive that cannot be read is UNKNOWN, never a pass or a refusal', (t) => {
  const root = work(t);
  const folder = join(root, 'out'); mkdirSync(folder);
  writeFileSync(join(root, 'text.tgz'), 'not a tarball');
  const notGzip = extractArchive(join(root, 'text.tgz'), folder);
  assert.deepEqual([notGzip.outcome, ...codes(notGzip)], ['UNKNOWN', 'archive-unreadable']);
  const whole = tarball([{ path: 'a.txt', data: 'a'.repeat(2000) }]);
  const bad = Buffer.from(whole); // corrupt the gzip body
  bad[Math.floor(bad.length / 2)] ^= 0xff;
  writeFileSync(join(root, 'corrupt.tgz'), bad);
  assert.equal(listArchive(join(root, 'corrupt.tgz')).outcome, 'UNKNOWN');
  assert.deepEqual(codes(listArchive(join(root, 'missing.tgz'))), ['archive-unreadable']);
  assert.deepEqual(readdirSync(folder), []);
});
