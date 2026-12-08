import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { install, npmRun, output, pickFixture, run } from './pick-pack.mjs';

const packageRoot = fileURLToPath(new URL('../../', import.meta.url));

// The source tier. PACKAGES is packed from this repository's own files and its already installed
// dependencies (one `npm ci` per CI job), then installed offline into an empty directory, so a Case
// pays for a pack and an install, not for a copy of the package and its own `npm ci`. The result has
// the shape of the end to end `setup()` of pick-pack.mjs, which only the end to end Case uses.
export function setup(context) {
  const work = mkdtempSync(join(tmpdir(), 'kaal-pick-pack-test-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  const [tool] = output(npmRun(['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work], packageRoot));
  const toolTarball = join(work, tool.filename);
  const consumer = join(work, 'tool');
  install(toolTarball, consumer);
  const installed = join(consumer, 'node_modules', '@kaihacksai', 'kaal-packages');
  const cli = join(installed, 'skills', 'kaal-packages', 'scripts', 'kaal-packages.mjs');
  const command = (...args) => run(process.execPath, [cli, ...args]);
  return { work, consumer, installed, tool, toolTarball, command, pick: folder => pickFixture(context, work, command, folder) };
}
