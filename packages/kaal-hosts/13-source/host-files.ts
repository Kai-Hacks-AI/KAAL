// Temporary folders, removal, move, links and path inspection (HOSTS CHG20, REQ16). Reports what the host did; judges nothing.
// Erasable TypeScript syntax, Node 24 or later.
import { chmodSync, linkSync, lstatSync, mkdtempSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { HostsError } from './files.ts';
import type { Done } from './result.ts';

const code = (e: unknown): string | undefined => (e as { code?: string }).code;
const fact = (c: string, message: string, detail?: unknown): Done => ({ outcome: 'PASS', diagnostics: c ? [{ code: c, message }] : [], detail });
const refuse = (c: string, message: string): Done => ({ outcome: 'FAIL', diagnostics: [{ code: c, message }] });
const unknown = (c: string, message: string): Done => ({ outcome: 'UNKNOWN', diagnostics: [{ code: c, message }] });
const RETRY = new Set(['EPERM', 'EBUSY', 'EACCES', 'ENOTEMPTY']);
const windows = (): boolean => process.platform === 'win32';
const pause = (ms: number): void => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };
// Retries only on Windows, where a handle held for a moment (an indexer, an antivirus scan) makes these calls fail; elsewhere a failure is final.
function withRetry<T>(run: () => T): T {
  for (let attempt = 0; ; attempt++) {
    try { return run(); } catch (e) {
      if (!windows() || !RETRY.has(code(e) ?? '') || attempt >= 20) throw e;
      pause(25 + attempt * 10);
    }
  }
}
const needPath = (path: unknown, what: string): string => { if (typeof path !== 'string' || path === '') throw new HostsError('USAGE', `${what} is required`); return path; };

export function systemTempDir(): string { return realpathSync(tmpdir()); }

// A unique, new folder under the system temporary folder. The prefix is a name part, not a path.
export function makeTempDir(prefix = 'hosts-'): Done {
  if (typeof prefix !== 'string' || /[\\/]/.test(prefix)) throw new HostsError('USAGE', 'a prefix is a name, not a path');
  try { const path = mkdtempSync(join(systemTempDir(), prefix)); return fact('', '', { path }); } catch (e) { return unknown('cannot-create', `no temporary folder could be made (${code(e) ?? String(e)})`); }
}

function makeWritable(path: string): void {
  const s = lstatSync(path);
  if (s.isSymbolicLink()) return;
  if (s.isDirectory()) { chmodSync(path, 0o700); for (const name of readdirSync(path)) makeWritable(join(path, name)); } else chmodSync(path, s.mode | 0o200);
}

// Removes a file or a tree, forced: a path that is absent is already removed (PASS, removed: false). A read-only entry does not stop it.
// On Windows it retries while a handle is held; a handle that stays held is FAIL `still-in-use`, never hidden.
export function removeTree(path: string): Done {
  needPath(path, 'a path');
  try { lstatSync(path); } catch (e) { if (code(e) === 'ENOENT' || code(e) === 'ENOTDIR') return fact('', '', { removed: false }); return unknown('cannot-examine', `${path} could not be examined (${code(e) ?? String(e)})`); }
  const remove = () => withRetry(() => rmSync(path, { recursive: true, force: true, maxRetries: 0 }));
  try {
    try { remove(); } catch (e) {
      // A read-only folder (a package store, an extracted archive) refuses to lose its entries on Linux and macOS: make the tree writable, then remove it once more.
      if (windows() || (code(e) !== 'EACCES' && code(e) !== 'EPERM')) throw e;
      makeWritable(path);
      remove();
    }
  } catch (e) {
    if (RETRY.has(code(e) ?? '')) return refuse('still-in-use', `${path} could not be removed (${code(e)})`);
    return unknown('cannot-remove', `${path} could not be removed (${code(e) ?? String(e)})`);
  }
  try { lstatSync(path); } catch (e) { if (code(e) === 'ENOENT') return fact('', '', { removed: true }); }
  return refuse('still-present', `${path} is still present after removal`);
}

// Moves an entry by renaming it, within one volume, with the Windows retry. An existing target is FAIL `target-exists` and is not replaced; a missing source is FAIL `source-absent`.
export function moveEntry(from: string, to: string): Done {
  needPath(from, 'a source'); needPath(to, 'a target');
  try { lstatSync(from); } catch (e) { if (code(e) === 'ENOENT') return refuse('source-absent', `${from} does not exist`); return unknown('cannot-examine', `${from} could not be examined (${code(e) ?? String(e)})`); }
  try { lstatSync(to); return refuse('target-exists', `${to} already exists`); } catch (e) { if (code(e) !== 'ENOENT') return unknown('cannot-examine', `${to} could not be examined (${code(e) ?? String(e)})`); }
  try { withRetry(() => renameSync(from, to)); return fact('', '', { from, to }); } catch (e) {
    if (code(e) === 'EXDEV') return refuse('other-volume', `${from} and ${to} are on different volumes`);
    if (RETRY.has(code(e) ?? '')) return refuse('still-in-use', `${from} could not be moved (${code(e)})`);
    return unknown('cannot-move', `${from} could not be moved (${code(e) ?? String(e)})`);
  }
}

export type LinkKind = 'hard' | 'symbolic' | 'junction';
// Creates a link at `path` pointing at `target`. `junction` is a Windows folder junction (no privilege needed); on other systems it is a symbolic link.
// A host that refuses (privilege, file system) is FAIL `link-refused`, told plainly. An existing `path` is FAIL `path-exists`.
export function makeLink(kind: LinkKind, target: string, path: string): Done {
  if (kind !== 'hard' && kind !== 'symbolic' && kind !== 'junction') throw new HostsError('USAGE', 'a link kind is hard, symbolic or junction');
  needPath(target, 'a target'); needPath(path, 'a path');
  try { lstatSync(path); return refuse('path-exists', `${path} already exists`); } catch (e) { if (code(e) !== 'ENOENT') return unknown('cannot-examine', `${path} could not be examined (${code(e) ?? String(e)})`); }
  try {
    if (kind === 'hard') linkSync(target, path);
    else if (kind === 'junction') symlinkSync(target, path, 'junction');
    else {
      // On Windows a symbolic link must say whether it points at a folder; the target is read relative to the link's own folder.
      let type: 'file' | 'dir' | undefined;
      if (windows()) { try { type = lstatSync(resolve(dirname(path), target)).isDirectory() ? 'dir' : 'file'; } catch { type = 'file'; } }
      symlinkSync(target, path, type);
    }
    return fact('', '', { kind, target, path });
  } catch (e) {
    if (code(e) === 'EPERM' || code(e) === 'EACCES' || code(e) === 'ENOTSUP' || code(e) === 'EXDEV' || code(e) === 'EMLINK') return refuse('link-refused', `the host refused a ${kind} link at ${path} (${code(e)})`);
    if (code(e) === 'ENOENT') return refuse('target-absent', `${target} does not exist (a ${kind} link needs it)`);
    return unknown('cannot-link', `${path} could not be linked (${code(e) ?? String(e)})`);
  }
}

export type EntryKind = 'file' | 'folder' | 'link' | 'other' | 'absent';
export type PathInfo = { kind: EntryKind; size?: number; mode?: number; linkTarget?: string; realPath: string | null };
// Describes the entry at `path` itself, never what a link points to (lstat): kind, size, mode, and for a link its stored target text.
// `realPath` is the one field that resolves: the canonical path with every link on the way resolved, null when the path is absent or a link in it is broken.
export function inspectPath(path: string): Done {
  needPath(path, 'a path');
  let real: string | null = null;
  try { real = realpathSync(path); } catch (e) { if (!['ENOENT', 'ENOTDIR', 'ELOOP'].includes(code(e) ?? '')) return unknown('cannot-examine', `${path} could not be resolved (${code(e) ?? String(e)})`); }
  let s;
  try { s = lstatSync(path); } catch (e) {
    if (code(e) === 'ENOENT' || code(e) === 'ENOTDIR') return fact('', '', { kind: 'absent', realPath: null } satisfies PathInfo);
    return unknown('cannot-examine', `${path} could not be examined (${code(e) ?? String(e)})`);
  }
  const kind: EntryKind = s.isSymbolicLink() ? 'link' : s.isFile() ? 'file' : s.isDirectory() ? 'folder' : 'other';
  const info: PathInfo = { kind, size: s.size, mode: windows() ? s.mode & 0o666 : s.mode & 0o7777, realPath: real };
  if (kind === 'link') { try { info.linkTarget = readlinkSync(path); } catch { /* reported by its absence */ } }
  return fact('', '', info);
}
