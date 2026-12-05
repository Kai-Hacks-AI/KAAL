import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBoots, install, pack, run } from './boots-build.ts';

const fixture = fileURLToPath(new URL('./dist-skill-package/', import.meta.url));

// A clean consumer that is not a Git repository, with BOOTS and the fixture package as npm transport.
export function registryConsumer(context: { after: (fn: () => void) => void }) {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball, pack(fixture, work)]);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bin = join(bootRoot, JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8')).bin.kaal);
  const kaal = (...args: string[]) => run(process.execPath, [bin, ...args], consumer);
  const list = () => JSON.parse(kaal('list', '--json'));
  // Transport only: once init has run, the package may leave node_modules.
  const removeTransport = () => rmSync(join(consumer, 'node_modules', '@boots-fixture'), { recursive: true });
  return { work, consumer, kaal, list, removeTransport };
}
