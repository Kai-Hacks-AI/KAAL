import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Manifest = Record<string, any>;
export type FileEntry = { path: string; integrity: string; size: number };
export type Outcome = { outcome: string; detail?: Record<string, unknown> };

export async function digest(bytes: Uint8Array<ArrayBuffer> | Buffer) {
  const hash = await crypto.subtle.digest('SHA-512', new Uint8Array(bytes));
  return `sha512-${Buffer.from(hash).toString('base64')}`;
}

export function contentDigest(files: { path: string; integrity: string }[]) {
  return digest(Buffer.from(JSON.stringify(files.map(({ path, integrity }) => [path, integrity]))));
}

export function pathIn(directory: string, path: unknown): string {
  if (typeof path !== 'string' || win32.parse(path).root || path.includes('\\') ||
      path.split('/').some(part => part === '' || part === '.' || part === '..')) {
    throw new Error(`Invalid package path: ${path}`);
  }
  return join(directory, path);
}

export async function copyFile(source: string, target: string, path: string): Promise<FileEntry> {
  const from = pathIn(realpathSync(source), path);
  const stat = lstatSync(from);
  if (!stat.isFile() || realpathSync(from) !== from) throw new Error(`The selected path is not a regular file: ${path}`);
  const bytes = readFileSync(from);
  const to = pathIn(target, path);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, bytes, { mode: stat.mode & 0o777 });
  return { path, integrity: await digest(bytes), size: bytes.length };
}

export function npmPack(directory: string, options: string[]): Manifest {
  const args = ['pack', '--json', '--ignore-scripts', '--offline', '--workspaces=false', ...options];
  const cwd = directory;
  const npm = process.env.npm_execpath;
  const result = npm ? spawnSync(process.execPath, [npm, ...args], { cwd, encoding: 'utf8' })
    : spawnSync('npm', args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'npm could not pack the package');
  return JSON.parse(result.stdout)[0];
}

// The package root of the running PACKAGES tool, wherever it runs from: the repository package when run from the
// TypeScript source (13-source/skills/kaal-packages/scripts), the installed or built package when run as JavaScript
// (skills/kaal-packages/scripts). It is the nearest folder up that holds the package manifest.
export function toolRoot(): string {
  let directory = dirname(fileURLToPath(import.meta.url));
  while (!existsSync(join(directory, 'package.json'))) {
    const parent = dirname(directory);
    if (parent === directory) throw new Error('The PACKAGES package folder cannot be found');
    directory = parent;
  }
  return directory;
}

// The command entry beside this file, as TypeScript source or as built JavaScript.
export function commandPath(): string {
  const here = fileURLToPath(import.meta.url);
  return join(dirname(here), `kaal-packages${here.endsWith('.ts') ? '.ts' : '.js'}`);
}

// The libraries a bundled dependency needs travel with it: npm bundles what a bundled dependency itself requires.
export function withNeeded(nodeModules: string, names: string[]): string[] {
  const found = new Set<string>();
  const visit = (name: string): void => {
    if (found.has(name)) return;
    let installed: Manifest;
    try {
      installed = JSON.parse(readFileSync(join(nodeModules, name, 'package.json'), 'utf8'));
    } catch {
      return;
    }
    found.add(name);
    for (const needed of Object.keys({ ...installed.dependencies, ...installed.optionalDependencies })) visit(needed);
  };
  names.forEach(visit);
  return [...found];
}
