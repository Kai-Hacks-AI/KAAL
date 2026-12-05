import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildBoots, install } from './boots-build.ts';

// A clean consumer with only BOOTS installed. The SHARES library that BOOTS bundles is reached only to check the
// conformance of what BOOTS prints, through SHARES' own `check` command; no result shape is restated here.
export function sharesConsumer(context: { after: (fn: () => void) => void }) {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball]);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bootManifest = JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8'));
  const bin = join(bootRoot, bootManifest.bin.kaal);
  const shares = join(bootRoot, 'node_modules', '@kaihacksai', 'kaal-shares');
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
