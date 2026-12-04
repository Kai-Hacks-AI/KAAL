import { spawnSync } from 'node:child_process';
import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, win32 } from 'node:path';

export async function digest(bytes) {
  const hash = await crypto.subtle.digest('SHA-512', bytes);
  return `sha512-${Buffer.from(hash).toString('base64')}`;
}

export function contentDigest(files) {
  return digest(Buffer.from(JSON.stringify(files.map(({ path, integrity }) => [path, integrity]))));
}

export function pathIn(directory, path) {
  if (typeof path !== 'string' || win32.parse(path).root || path.includes('\\') ||
      path.split('/').some(part => part === '' || part === '.' || part === '..')) {
    throw new Error(`Invalid package path: ${path}`);
  }
  return join(directory, path);
}

export async function copyFile(source, target, path) {
  const from = pathIn(realpathSync(source), path);
  const stat = lstatSync(from);
  if (!stat.isFile() || realpathSync(from) !== from) throw new Error(`The selected path is not a regular file: ${path}`);
  const bytes = readFileSync(from);
  const to = pathIn(target, path);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, bytes, { mode: stat.mode & 0o777 });
  return { path, integrity: await digest(bytes), size: bytes.length };
}

export function npmPack(directory, options) {
  const args = ['pack', '--json', '--ignore-scripts', '--offline', '--workspaces=false', ...options];
  const cwd = directory;
  const npm = process.env.npm_execpath;
  const result = npm ? spawnSync(process.execPath, [npm, ...args], { cwd, encoding: 'utf8' })
    : spawnSync('npm', args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'npm could not pack the package');
  return JSON.parse(result.stdout)[0];
}
