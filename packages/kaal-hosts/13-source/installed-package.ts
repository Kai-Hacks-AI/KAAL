// installedPackagePath: where an installed npm package ships a file (HOSTS CHG22, REQ18). Reads only; judges nothing about the package.
// The package is found the way Node does, through each node_modules from the workspace upward. A link to the package is followed and its real path is the resolved package root;
// what is asked for must resolve inside that root, compared by path parts. Erasable TypeScript syntax, Node 24 or later.
import { lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, parse, relative, posix, win32 } from 'node:path';
import { HostsError } from './files.ts';
import type { Done } from './result.ts';

const NAME = /^(?:@[a-z0-9~][a-z0-9._~-]*\/)?[a-z0-9~][a-z0-9._~-]*$/;
const code = (e: unknown): string | undefined => (e as { code?: string }).code;
const fact = (code: string, message: string, detail: unknown): Done => ({ outcome: 'PASS', diagnostics: [{ code, message }], detail });
const refuse = (code: string, message: string): Done => ({ outcome: 'FAIL', diagnostics: [{ code, message }] });
const unknown = (code: string, message: string): Done => ({ outcome: 'UNKNOWN', diagnostics: [{ code, message }] });
// Contained means: the path from the root to it never begins with a `..` part. A name that merely starts with two dots (`..metadata`) is a legitimate part, so this compares parts, not text.
const inside = (root: string, path: string): boolean => { const r = relative(root, path); return r === '' || (!isAbsolute(r) && r.split(/[\\/]/)[0] !== '..'); };

export function installedPackagePath(workspace: string, packageName: string, relativePath: string): Done {
  if (typeof packageName !== 'string' || !NAME.test(packageName)) throw new HostsError('USAGE', `${String(packageName)} is not a package name`);
  if (typeof relativePath !== 'string' || relativePath === '' || posix.isAbsolute(relativePath) || win32.isAbsolute(relativePath) || relativePath.split(/[\\/]/).includes('..')) {
    throw new HostsError('USAGE', `${String(relativePath)} is not a path inside a package`);
  }
  if (typeof workspace !== 'string' || workspace === '') throw new HostsError('USAGE', 'a workspace is required');

  // Find the package: the first node_modules from the workspace upward that holds it. A folder that cannot be read is UNKNOWN, never "not installed".
  let packageDir: string | undefined;
  for (let dir = join(workspace, '.'); ; dir = dirname(dir)) {
    const candidate = join(dir, 'node_modules', ...packageName.split('/'));
    try { lstatSync(candidate); packageDir = candidate; break; } catch (e) {
      if (code(e) !== 'ENOENT' && code(e) !== 'ENOTDIR') return unknown('folder-unreadable', `${candidate} could not be examined (${code(e) ?? String(e)})`);
    }
    if (dir === parse(dir).root || dirname(dir) === dir) break;
  }
  if (packageDir === undefined) return fact('package-not-installed', `${packageName} is not installed under ${workspace} or a parent`, { installed: false });

  let packageRoot: string;
  try { packageRoot = realpathSync(packageDir); } catch (e) {
    if (code(e) === 'ELOOP') return refuse('link-loop', `${packageDir} is a link loop`);
    if (code(e) === 'ENOENT') return refuse('link-dangling', `${packageDir} is a link to nothing`);
    return unknown('folder-unreadable', `${packageDir} could not be resolved (${code(e) ?? String(e)})`);
  }

  const parts = relativePath.split(/[\\/]/).filter((p) => p !== '' && p !== '.');
  const logicalPath = join(packageDir, ...parts);
  // Walk the parts: a link on the way that points at nothing is a dangling link, not a path the package does not ship.
  let entry;
  let walked = packageDir;
  for (const part of parts) {
    walked = join(walked, part);
    try { entry = lstatSync(walked); } catch (e) {
      if (code(e) === 'ENOENT' || code(e) === 'ENOTDIR') return fact('path-not-shipped', `${packageName} does not ship ${relativePath}`, { installed: true, shipped: false, packageRoot });
      if (code(e) === 'ELOOP') return refuse('link-loop', `${walked} passes through a link loop`);
      return unknown('folder-unreadable', `${walked} could not be examined (${code(e) ?? String(e)})`);
    }
    if (entry.isSymbolicLink()) {
      try { realpathSync(walked); } catch (e) {
        if (code(e) === 'ELOOP') return refuse('link-loop', `${walked} is a link loop`);
        if (code(e) === 'ENOENT') return refuse('link-dangling', `${walked} is a link to nothing`);
        return unknown('folder-unreadable', `${walked} could not be resolved (${code(e) ?? String(e)})`);
      }
    }
  }
  let realPath: string;
  try { realPath = realpathSync(logicalPath); } catch (e) {
    if (code(e) === 'ELOOP') return refuse('link-loop', `${logicalPath} is a link loop`);
    if (code(e) === 'ENOENT') return refuse('link-dangling', `${logicalPath} is a link to nothing, or passes through one`);
    return unknown('folder-unreadable', `${logicalPath} could not be resolved (${code(e) ?? String(e)})`);
  }
  if (!inside(packageRoot, realPath)) return refuse('escapes-package-root', `${relativePath} of ${packageName} resolves to ${realPath}, outside the package root ${packageRoot}`);
  return { outcome: 'PASS', diagnostics: [], detail: { installed: true, shipped: true, logicalPath, realPath, packageRoot } };
}
