import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBoots, install, pack, run } from './boots-build.ts';

const fixture = fileURLToPath(new URL('./skill-tarball-package/', import.meta.url));
const alternative = fileURLToPath(new URL('./skill-tarball-package-alt/', import.meta.url));
const conflictFixture = fileURLToPath(new URL('./command-package-alt/', import.meta.url));
const commandFixture = fileURLToPath(new URL('./command-package/', import.meta.url));

// A clean consumer that is not a Git repository, with BOOTS and the fixture package as npm transport.
export function registryConsumer(context: { after: (fn: () => void) => void }, options: { alternative?: boolean; commands?: boolean; conflict?: boolean } = {}) {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball, pack(fixture, work), ...(options.alternative ? [pack(alternative, work)] : []), ...(options.commands ? [pack(commandFixture, work)] : []), ...(options.conflict ? [pack(conflictFixture, work)] : [])]);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bin = join(bootRoot, JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8')).bin.kaal);
  const kaal = (...args: string[]) => run(process.execPath, [bin, ...args], consumer);
  const list = () => JSON.parse(kaal('list', '--json'));
  // Transport only: once init has run, the package may leave node_modules.
  // Fails when BOOTS exits non-zero; returns the outcome so a Case can assert a refusal.
  const attempt = (...args: string[]) => spawnSync(process.execPath, [bin, ...args], { cwd: consumer, encoding: 'utf8' });
  const removeTransport = () => rmSync(join(consumer, 'node_modules', '@boots-fixture'), { recursive: true });
  return { work, consumer, kaal, attempt, list, removeTransport };
}

// A digest of every file under a directory, to show content stays byte-identical.
export function digest(directory: string): string {
  const hash = createHash('sha256');
  const walk = (path: string): void => {
    for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = join(path, entry.name);
      if (entry.isDirectory()) walk(full);
      else hash.update(relative(directory, full)).update(readFileSync(full));
    }
  };
  walk(directory);
  return hash.digest('hex');
}
