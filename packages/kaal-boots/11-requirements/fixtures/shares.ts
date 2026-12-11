import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBoots, install, pack } from './boots-build.ts';

const skillFixture = fileURLToPath(new URL('./skill-package/', import.meta.url));

// A clean consumer with only BOOTS installed. The SHARES library that BOOTS bundles is reached only to check the
// conformance of what BOOTS prints, through SHARES' own `check` command; no result shape is restated here.
export function sharesConsumer(context: { after: (fn: () => void) => void }, options: { skill?: boolean } = {}) {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball, ...(options.skill ? [pack(skillFixture, work)] : [])]);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bootManifest = JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8'));
  const bin = join(bootRoot, bootManifest.bin.kaal);
  // The Skill carries the library it needs (REQ12), so the bundled SHARES sits inside the Skill folder.
  const shares = join(bootRoot, 'skills', 'kaal-boots', 'node_modules', '@kaihacksai', 'kaal-shares');
  const sharesBin = join(shares, JSON.parse(readFileSync(join(shares, 'package.json'), 'utf8')).bin['kaal-shares']);
  const kaal = (...args: string[]) => spawnSync(process.execPath, [bin, ...args], { cwd: consumer, encoding: 'utf8' });
  // SHARES' conformance check of one printed line together with the exit code it came with.
  const conformance = (stdout: string, status: number | null) => {
    mkdirSync(join(work, 'checks'), { recursive: true });
    const file = join(work, 'checks', `result-${Math.abs(stdout.length)}-${status}.json`);
    writeFileSync(file, stdout);
    return spawnSync(process.execPath, [sharesBin, 'check', file, '--exit', String(status)], { cwd: consumer, encoding: 'utf8' });
  };
  // Exactly one line, parsed.
  const result = (stdout: string) => {
    const lines = stdout.split('\n').filter(Boolean);
    return { lines, parsed: JSON.parse(lines[0] ?? 'null') };
  };
  return { work, consumer, bootRoot, bootManifest, kaal, conformance, result };
}

// A digest of every file under a directory (sorted paths and contents), to show two trees hold the same content.
export function treeDigest(directory: string): string {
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
