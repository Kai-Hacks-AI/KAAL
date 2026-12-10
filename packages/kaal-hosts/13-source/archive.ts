// Safe reading of gzip tarballs (HOSTS CHG20, REQ16). HOSTS refuses unsafe entries as a host safety property and says what it refused; it judges nothing about a package.
// Read in process (no tar program), so the behaviour is the same on Linux, Windows and macOS. Erasable TypeScript syntax, Node 24 or later.
import { chmodSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, posix, win32 } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { HostsError } from './files.ts';
import type { Done } from './result.ts';

export type ArchiveKind = 'file' | 'folder' | 'link' | 'other';
export type ArchiveEntry = { path: string; kind: ArchiveKind; size: number; linkType?: 'hard' | 'symbolic'; linkTarget?: string; mode: number; data: Buffer };
export type ListedEntry = Omit<ArchiveEntry, 'data'>;

const code = (e: unknown): string | undefined => (e as { code?: string }).code;
const unknown = (c: string, message: string): Done => ({ outcome: 'UNKNOWN', diagnostics: [{ code: c, message }] });
const text = (b: Buffer, from: number, length: number): string => { const s = b.subarray(from, from + length); const z = s.indexOf(0); return s.subarray(0, z < 0 ? s.length : z).toString('utf8'); };
function number(b: Buffer, from: number, length: number): number {
  if (b[from]! & 0x80) { let n = 0; for (let i = from + 1; i < from + length; i++) n = n * 256 + b[i]!; return n; }
  const s = text(b, from, length).trim();
  return s === '' ? 0 : parseInt(s, 8);
}
const pax = (data: Buffer): Record<string, string> => {
  const out: Record<string, string> = {};
  let at = 0;
  while (at < data.length) {
    const space = data.indexOf(0x20, at); if (space < 0) break;
    const len = parseInt(data.subarray(at, space).toString('ascii'), 10); if (!(len > 0)) break;
    const record = data.subarray(space + 1, at + len - 1).toString('utf8');
    const eq = record.indexOf('='); if (eq > 0) out[record.slice(0, eq)] = record.slice(eq + 1);
    at += len;
  }
  return out;
};

class Unreadable extends Error {}

// Parses a (decompressed) tar stream into entries. Throws Unreadable for anything that is not a tar HOSTS can read to its end.
function parseTar(tar: Buffer): ArchiveEntry[] {
  const entries: ArchiveEntry[] = [];
  let at = 0;
  let nextPath: string | undefined, nextLink: string | undefined, nextSize: number | undefined;
  let ended = false;
  while (at + 512 <= tar.length) {
    const h = tar.subarray(at, at + 512);
    if (h.every((x) => x === 0)) { ended = true; break; }
    let sum = 0; for (let i = 0; i < 512; i++) sum += i >= 148 && i < 156 ? 32 : h[i]!;
    if (sum !== parseInt(text(h, 148, 8).trim() || 'x', 8)) throw new Unreadable('a header checksum does not match');
    const type = String.fromCharCode(h[156]!);
    let size = number(h, 124, 12);
    if (nextSize !== undefined) size = nextSize;
    const dataStart = at + 512;
    if (!Number.isFinite(size) || size < 0 || dataStart + size > tar.length) throw new Unreadable('an entry runs past the end of the archive');
    const data = tar.subarray(dataStart, dataStart + size);
    at = dataStart + Math.ceil(size / 512) * 512;
    if (type === 'x') { const p = pax(data); nextPath = p.path ?? nextPath; nextLink = p.linkpath ?? nextLink; if (p.size !== undefined) nextSize = parseInt(p.size, 10); continue; }
    if (type === 'g') continue;
    if (type === 'L') { nextPath = text(data, 0, data.length); continue; }
    if (type === 'K') { nextLink = text(data, 0, data.length); continue; }
    const ustar = text(h, 257, 5) === 'ustar';
    const prefix = ustar ? text(h, 345, 155) : '';
    let path = nextPath ?? (prefix ? `${prefix}/${text(h, 0, 100)}` : text(h, 0, 100));
    const linkTarget = nextLink ?? text(h, 157, 100);
    nextPath = nextLink = nextSize = undefined;
    const mode = number(h, 100, 8);
    if (type === '0' || type === '\0' || type === '7') entries.push({ path, kind: 'file', size, mode, data });
    else if (type === '5') entries.push({ path, kind: 'folder', size: 0, mode, data: Buffer.alloc(0) });
    else if (type === '1' || type === '2') entries.push({ path, kind: 'link', size: 0, mode, linkType: type === '1' ? 'hard' : 'symbolic', linkTarget, data: Buffer.alloc(0) });
    else entries.push({ path, kind: 'other', size, mode, data: Buffer.alloc(0) });
  }
  if (!ended && at !== tar.length) throw new Unreadable('the archive ends inside a header');
  if (!ended && entries.length === 0 && tar.length > 0) throw new Unreadable('no tar entries were found');
  return entries;
}

function read(file: string): ArchiveEntry[] | Done {
  if (typeof file !== 'string' || file === '') throw new HostsError('USAGE', 'an archive file is required');
  let raw: Buffer;
  try { raw = readFileSync(file); } catch (e) { return unknown('archive-unreadable', `${file} could not be read (${code(e) ?? String(e)})`); }
  if (raw.length < 2 || raw[0] !== 0x1f || raw[1] !== 0x8b) return unknown('archive-unreadable', `${file} is not a gzip file`);
  try { return parseTar(gunzipSync(raw)); } catch (e) { return unknown('archive-unreadable', `${file} could not be read as a tarball (${e instanceof Error ? e.message : String(e)})`); }
}

// The bytes of one regular file in a gzip tarball (internal to HOSTS, not exported from the library): undefined when the tarball cannot be read or holds no such file.
export function readArchiveFile(file: string, path: string): Buffer | undefined {
  const entries = read(file);
  if (!Array.isArray(entries)) return undefined;
  return entries.find((e) => e.kind === 'file' && e.path === path)?.data;
}

// Lists a gzip tarball's entries without extracting anything: path, kind (file, folder, link, other), size, and for a link its kind and target.
export function listArchive(file: string): Done {
  const entries = read(file);
  if (!Array.isArray(entries)) return entries;
  return { outcome: 'PASS', diagnostics: [], detail: { entries: entries.map(({ data: _data, ...rest }): ListedEntry => rest) } };
}

const inside = (root: string, path: string): boolean => { const r = relative(root, path); return r === '' || (!isAbsolute(r) && r.split(/[\\/]/)[0] !== '..'); };
// Why an entry's path cannot be placed inside the target folder, or undefined when it can.
function unsafe(path: string): string | undefined {
  if (path.includes('\0')) return 'a NUL in the path';
  if (posix.isAbsolute(path) || win32.isAbsolute(path) || /^[a-zA-Z]:/.test(path)) return 'an absolute path or a drive letter';
  if (path.includes('\\')) return 'a backslash in the path';
  if (path.split('/').includes('..')) return 'a `..` part';
  return undefined;
}

export type Refusal = { path: string; reason: string; code: string };
// Extracts a gzip tarball once into an EMPTY existing folder. Every entry is checked before anything is written; if any is refused nothing is written (FAIL, with `refused`).
// Refused: a path with `..`, an absolute path, a drive letter or a backslash; any link entry (hard or symbolic); a device, FIFO or other special entry; a path under a file the archive made.
// Never sets an owner; the setuid, setgid and sticky bits are dropped. An archive that cannot be read is UNKNOWN.
export function extractArchive(file: string, folder: string): Done {
  if (typeof folder !== 'string' || folder === '') throw new HostsError('USAGE', 'a target folder is required');
  const entries = read(file);
  if (!Array.isArray(entries)) return entries;
  let names: string[];
  try { names = readdirSync(folder); } catch (e) {
    if (code(e) === 'ENOENT' || code(e) === 'ENOTDIR') return { outcome: 'FAIL', diagnostics: [{ code: 'folder-absent', message: `${folder} is not an existing folder` }] };
    return unknown('folder-unreadable', `${folder} could not be read (${code(e) ?? String(e)})`);
  }
  if (names.length > 0) return { outcome: 'FAIL', diagnostics: [{ code: 'folder-not-empty', message: `${folder} is not empty; an archive is extracted only into an empty folder` }] };

  const root = resolve(folder);
  const refused: Refusal[] = [];
  const kinds = new Map<string, 'file' | 'folder'>();
  const planned: { rel: string; entry: ArchiveEntry }[] = [];
  for (const entry of entries) {
    const bad = unsafe(entry.path);
    if (bad) { refused.push({ path: entry.path, code: 'unsafe-path', reason: bad }); continue; }
    if (entry.kind === 'link') { refused.push({ path: entry.path, code: 'link-entry', reason: `a ${entry.linkType} link to ${entry.linkTarget}` }); continue; }
    if (entry.kind === 'other') { refused.push({ path: entry.path, code: 'special-entry', reason: 'not a file, folder or link' }); continue; }
    const rel = entry.path.split('/').filter((p) => p !== '' && p !== '.').join('/');
    if (rel === '') continue;
    if (!inside(root, resolve(root, rel))) { refused.push({ path: entry.path, code: 'unsafe-path', reason: 'it leaves the target folder' }); continue; }
    const parts = rel.split('/');
    let clash = false;
    for (let i = 1; i < parts.length; i++) if (kinds.get(parts.slice(0, i).join('/')) === 'file') clash = true;
    if (clash || (kinds.has(rel) && kinds.get(rel) !== (entry.kind === 'file' ? 'file' : 'folder'))) { refused.push({ path: entry.path, code: 'conflicting-entries', reason: 'it conflicts with an earlier entry' }); continue; }
    kinds.set(rel, entry.kind === 'file' ? 'file' : 'folder');
    planned.push({ rel, entry });
  }
  if (refused.length > 0) return { outcome: 'FAIL', diagnostics: refused.map((r) => ({ code: r.code, message: `${r.path}: ${r.reason}` })), detail: { refused, written: [] } };

  const written: { path: string; kind: 'file' | 'folder'; size: number }[] = [];
  try {
    for (const { rel, entry } of planned) {
      const target = join(root, ...rel.split('/'));
      if (entry.kind === 'folder') { mkdirSync(target, { recursive: true }); written.push({ path: rel, kind: 'folder', size: 0 }); continue; }
      mkdirSync(dirname(target), { recursive: true });
      try { if (lstatSync(target).isSymbolicLink()) throw new Error(`${rel} is a link`); } catch (e) { if (code(e) !== 'ENOENT') throw e; }
      writeFileSync(target, entry.data);
      if (process.platform !== 'win32') chmodSync(target, entry.mode & 0o777);
      written.push({ path: rel, kind: 'file', size: entry.size });
    }
  } catch (e) {
    return { outcome: 'UNKNOWN', diagnostics: [{ code: 'extract-failed', message: `extraction stopped (${code(e) ?? (e instanceof Error ? e.message : String(e))}); ${written.length} entries were written` }], detail: { refused: [], written } };
  }
  return { outcome: 'PASS', diagnostics: [], detail: { refused: [], written } };
}
