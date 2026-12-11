import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const packageRoot = fileURLToPath(new URL('../../', import.meta.url));
export const packagesRoot = fileURLToPath(new URL('../../../kaal-packages/', import.meta.url));
export const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

export function run(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', shell: command === 'npm.cmd' });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

export function pack(source: string, work: string): string {
  const [info] = JSON.parse(run(npm, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', work], source));
  return join(work, info.filename);
}

export function install(consumer: string, work: string, archives: string[]): void {
  mkdirSync(consumer, { recursive: true });
  run(npm, ['install', '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', '--cache', join(work, 'cache'), ...archives], consumer);
}

// BOOTS ships what PACKAGES builds: install the PACKAGES tool from its tarball, then Pick and Pack through its CLI.
export function buildBoots(context: { after: (fn: () => void) => void }): { work: string; tarball: string } {
  const work = mkdtempSync(join(tmpdir(), 'kaal-boots-case-'));
  context.after(() => rmSync(work, { recursive: true, force: true }));
  // PACKAGES is built by its own Pick (CHG25): Pick it from source, pack its dist as the tool tarball, install that.
  const src = join(packagesRoot, '13-source', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.ts');
  const own = JSON.parse(run(process.execPath, [src, 'pick', packagesRoot.replace(/\/$/, '')], work));
  context.after(() => rmSync(dirname(own.handoff), { recursive: true, force: true }));
  const toolTarball = pack(own.dist, work);
  const tool = join(work, 'tool');
  install(tool, join(work, 'tool-work'), [toolTarball]);
  const toolRoot = join(tool, 'node_modules', '@kaihacksai', 'kaal-packages');
  const cli = join(toolRoot, JSON.parse(readFileSync(join(toolRoot, 'package.json'), 'utf8')).bin['kaal-packages']);
  const picked = JSON.parse(run(process.execPath, [cli, 'pick', packageRoot], work));
  context.after(() => rmSync(dirname(picked.handoff), { recursive: true, force: true }));
  const packed = JSON.parse(run(process.execPath, [cli, 'pack', picked.handoff, '--tool-tarball', toolTarball], work));
  return { work, tarball: packed.tarball };
}
