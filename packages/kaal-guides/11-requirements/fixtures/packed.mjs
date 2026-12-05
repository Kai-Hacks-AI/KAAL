import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';

export const packageRoot = new URL('../../', import.meta.url).pathname;

export function walk(directory) {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// Packs the package for real and unpacks the tarball, so a Case inspects the shipped files themselves.
export function packAndUnpack(context) {
  const work = mkdtempSync(join(tmpdir(), 'kaal-guides-packed-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const pack = spawnSync('npm', ['pack', '--ignore-scripts', '--pack-destination', work], { cwd: packageRoot, encoding: 'utf8' });
  if (pack.status !== 0) throw new Error(`npm pack failed: ${pack.stderr}`);
  const tarball = join(work, pack.stdout.trim().split('\n').pop());
  const unpack = spawnSync('tar', ['-xzf', tarball, '-C', work], { encoding: 'utf8' });
  if (unpack.status !== 0) throw new Error(`tar failed: ${unpack.stderr}`);
  const root = join(work, 'package');
  return { root, files: walk(root).map(path => relative(root, path)) };
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}
