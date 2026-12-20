// REQ10: the file-system and path work that differs between operating systems. Callers import none of node:fs, node:path or node:os for this.
import { chmodSync, closeSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { basename, dirname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export class HostsError extends Error {
  readonly code: string;
  constructor(code: string, message: string) { super(message); this.name = 'HostsError'; this.code = code; }
}

export type PathKind = 'absent' | 'file' | 'directory' | 'symlink' | 'other';

export function pathKind(path: string): PathKind {
  let s;
  try { s = lstatSync(path); } catch (e) { if ((e as { code?: string }).code === 'ENOENT' || (e as { code?: string }).code === 'ENOTDIR') return 'absent'; throw e; }
  if (s.isSymbolicLink()) return 'symlink';
  if (s.isFile()) return 'file';
  if (s.isDirectory()) return 'directory';
  return 'other';
}

export function resolveWorkspacePath(workspace: string, relativePath: string): string {
  const parts = relativePath.split('/');
  for (const p of parts) {
    if (p === '' || p === '.' || p === '..' || p === 'node_modules' || p === '.git' || /[<>:"|?*\\\u0000-\u001f]/.test(p)) {
      throw new HostsError('INVALID_PATH', `Not a workspace-relative path: ${JSON.stringify(relativePath)}`);
    }
  }
  let current = workspace;
  for (const p of parts) {
    current = join(current, p);
    const kind = pathKind(current);
    if (kind === 'symlink') throw new HostsError('SYMLINK_REFUSED', `A symbolic link is in the path: ${relativePath}`);
    if (kind === 'absent') break;
  }
  return resolve(workspace, ...parts);
}

const entries = (dir: string) => readdirSync(dir).sort();
const executable = (mode: number) => process.platform === 'win32' ? false : (mode & 0o111) !== 0;

export function sameTree(left: string, right: string): boolean {
  const [a, b] = [pathKind(left), pathKind(right)];
  if (a !== b || (a !== 'file' && a !== 'directory')) return false;
  if (a === 'file') {
    return executable(statSync(left).mode) === executable(statSync(right).mode) && readFileSync(left).equals(readFileSync(right));
  }
  const [l, r] = [entries(left), entries(right)];
  return l.length === r.length && l.every((n, i) => n === r[i] && sameTree(join(left, n), join(right, n)));
}

function assertPlain(path: string): void {
  const kind = pathKind(path);
  if (kind === 'directory') { for (const n of entries(path)) assertPlain(join(path, n)); return; }
  if (kind !== 'file') throw new HostsError('UNSUPPORTED_ENTRY', `Only files and directories can be placed: ${path}`);
}

export function placeTree(source: string, target: string): void {
  assertPlain(source);
  if (pathKind(target) !== 'absent') throw new HostsError('TARGET_EXISTS', `Target exists: ${target}`);
  const parent = dirname(resolve(target));
  // The ancestors that do not exist yet, deepest first: these are the only directories this call creates, so they are the only ones a failure may remove, each only if it is empty.
  const created: string[] = [];
  for (let p = parent; pathKind(p) === 'absent'; p = dirname(p)) created.push(p);
  let staging: string | undefined;
  try {
    mkdirSync(parent, { recursive: true });
    staging = mkdtempSync(join(parent, `.${basename(target)}-stage-`));
    const staged = join(staging, 'tree');
    cpSync(source, staged, { recursive: true, errorOnExist: true, force: false });
    if (pathKind(target) !== 'absent') throw new HostsError('TARGET_EXISTS', `Target exists: ${target}`);
    renameSync(staged, target);
  } catch (e) {
    // Never recursive: a directory that holds anything this call did not place is left as it is.
    for (const dir of created) { try { rmdirSync(dir); } catch { break; } }
    throw e;
  } finally {
    if (staging !== undefined) rmSync(staging, { recursive: true, force: true });
  }
}

export function readText(path: string): string {
  if (pathKind(path) === 'absent') return '';
  return readFileSync(path, 'utf8');
}

// Replaces a file by staging the new content beside it and moving it into place, keeping its mode where the host has one.
// The staging file is the operation's own: created exclusively ('wx') under a name no other entry has, so an existing entry is never
// written over, and only a file this call created is ever removed. A name that is taken is skipped, never reused.
function replaceByStaging(path: string, content: string): void {
  let staged: string | undefined;
  let fd: number | undefined;
  for (let attempt = 0; fd === undefined; attempt++) {
    const candidate = `${path}.${process.pid}.${randomBytes(6).toString('hex')}.stage`;
    try { fd = openSync(candidate, 'wx'); staged = candidate; } catch (e) {
      if ((e as { code?: string }).code !== 'EEXIST' || attempt >= 16) throw e;
    }
  }
  let moved = false;
  try {
    writeFileSync(fd, content, 'utf8');
    closeSync(fd);
    fd = undefined;
    if (pathKind(path) === 'file') chmodSync(staged!, statSync(path).mode & 0o7777);
    renameSync(staged!, path);
    moved = true;
  } finally {
    if (fd !== undefined) closeSync(fd);
    if (!moved) rmSync(staged!, { force: true });
  }
}

export function appendLineOnce(path: string, line: string): boolean {
  const text = readText(path);
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  if (lines.includes(line)) return false;
  const next = text + (text === '' || text.endsWith('\n') ? '' : eol) + line + eol;
  replaceByStaging(path, next);
  return true;
}

export async function withLock<T>(path: string, action: () => T | Promise<T>): Promise<T> {
  const lock = `${path}.lock`;
  mkdirSync(dirname(resolve(lock)), { recursive: true });
  let fd: number;
  try { fd = openSync(lock, 'wx'); } catch (e) {
    if ((e as { code?: string }).code === 'EEXIST') throw new HostsError('LOCK_HELD', `Lock is held: ${lock}`);
    throw e;
  }
  try { return await action(); } finally { closeSync(fd); rmSync(lock, { force: true }); }
}

export function relativeLink(fromDirectory: string, toFile: string): string {
  return relative(fromDirectory, toFile).split(sep).join('/');
}

// REQ10 item 11: a path given as text is read the same on every host. Both separators and repeated separators are one separator; no file is touched.
type TextPath = { drive: string; absolute: boolean; parts: string[]; escapes: boolean; lowest: number };
function readTextPath(text: string): TextPath {
  const flat = text.replace(/\\/g, '/');
  const m = /^([A-Za-z]):(?=\/|$)/.exec(flat);
  const rest = m ? flat.slice(2) : flat;
  const parts: string[] = [];
  let escapes = false;
  let lowest = Infinity; // the fewest parts the path ever held: a `..` that went below the root and came back in is still a path that left it
  for (const part of rest.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') { if (parts.length === 0) escapes = true; else parts.pop(); lowest = Math.min(lowest, parts.length); continue; }
    parts.push(part);
  }
  return { drive: m ? m[1].toLowerCase() : '', absolute: rest.startsWith('/'), parts, escapes, lowest };
}

export function relativePath(root: string, path: string): string | null {
  const [r, p] = [readTextPath(root), readTextPath(path)];
  if (r.drive !== p.drive || r.absolute !== p.absolute || r.escapes || p.escapes) return null;
  if (p.lowest < r.parts.length) return null;
  if (r.parts.length > p.parts.length || r.parts.some((part, i) => part !== p.parts[i])) return null;
  return p.parts.slice(r.parts.length).join('/');
}

export function fileName(path: string): string {
  const parts = readTextPath(path).parts;
  return parts.length === 0 ? '' : parts[parts.length - 1];
}

export function listFiles(directory: string): string[] {
  if (pathKind(directory) !== 'directory') throw new HostsError('NOT_A_DIRECTORY', `Not a directory: ${directory}`);
  const found: string[] = [];
  const walk = (dir: string, prefix: string): void => {
    for (const name of readdirSync(dir)) {
      if (name.includes('\\')) throw new HostsError('INVALID_PATH', `A name holds a backslash, which is a separator on some hosts: ${JSON.stringify(prefix + name)}`);
      const full = join(dir, name);
      const kind = pathKind(full);
      if (kind === 'directory') walk(full, `${prefix}${name}/`);
      else if (kind === 'file') found.push(`${prefix}${name}`);
      else throw new HostsError('UNSUPPORTED_ENTRY', `Only files and directories can be listed: ${full}`);
    }
  };
  walk(directory, '');
  return found.sort();
}

// REQ10 item 12: the exact bytes of a file; null when it is absent.
export function readBytes(path: string): Uint8Array | null {
  if (pathKind(path) === 'absent') return null;
  if (statSync(path).isDirectory()) throw new HostsError('NOT_A_FILE', `Not a file: ${path}`);
  return readFileSync(path);
}

// REQ10 item 13: the entries of one directory, one level, with their kind (links not followed), sorted by code unit.
export function listEntries(directory: string): { name: string; kind: PathKind }[] {
  if (pathKind(directory) !== 'directory') throw new HostsError('NOT_A_DIRECTORY', `Not a directory: ${directory}`);
  return readdirSync(directory).sort().map((name) => ({ name, kind: pathKind(join(directory, name)) }));
}

// REQ10 item 14: paths in the host's own form, from input read as item 11 reads it. No file is touched.
const hostForm = (text: string): string => (sep === '\\' ? text : text.replace(/\\/g, '/'));
export function joinPath(base: string, ...parts: string[]): string { return join(hostForm(base), ...parts.map(hostForm)); }
export function parentPath(path: string): string { return dirname(normalize(hostForm(path))); }
export function absolutePath(path: string): string { return resolve(hostForm(path)); }

// REQ10 item 15: writes UTF-8 text, replacing the file by staging beside it and moving it into place.
export function writeText(path: string, text: string): void {
  if (pathKind(dirname(resolve(path))) !== 'directory') throw new HostsError('NOT_A_DIRECTORY', `The folder of the file does not exist: ${path}`);
  replaceByStaging(path, text);
}

export function ensureDirectory(path: string): void { mkdirSync(path, { recursive: true }); }

// The real path of the deepest part that exists, followed by the part that does not exist yet.
export function realPath(path: string): string {
  const full = resolve(path);
  try { return realpathSync(full); } catch (e) {
    if ((e as { code?: string }).code !== 'ENOENT') throw e;
    const parent = dirname(full);
    if (parent === full) throw e;
    return join(realPath(parent), basename(full));
  }
}

export function packageResource(moduleUrl: string, relativePath: string): string {
  return resolve(dirname(fileURLToPath(moduleUrl)), relativePath);
}
