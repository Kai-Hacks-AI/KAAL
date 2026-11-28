// The shared set-up of the Cases of engineering/F106: the tool of engineering/acceptance/tarball-list.mjs with a canned `npm pack --json`.
import { join } from 'node:path';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
export const root = new URL(import.meta.url).pathname.split('/packages/')[0];
export const tool = join(root, 'engineering/acceptance/tarball-list.mjs');
export const listPath = join(root, 'engineering/acceptance/tarball-list.json');
export const read = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), 'utf8') : null);

/** What `npm pack --dry-run --json` prints for a package that ships `paths` (without the leading `package/`). */
export const pack = (paths) => JSON.stringify([{ files: paths.map((path) => ({ path })) }]);

/** Runs the tool with `mode` against a canned dry run and a list file; returns its status, output and the list file after. */
export function run(mode, { dry, list = [] } = {}) {
  const w = mkdtempSync(join(tmpdir(), 'f106-'));
  const listFile = join(w, 'list.json');
  const dryFile = join(w, 'dry.json');
  writeFileSync(listFile, JSON.stringify(list));
  if (dry !== undefined) writeFileSync(dryFile, dry);
  const r = spawnSync('node', [tool, mode, '--list', listFile, '--dry-run-output', dryFile], { encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}`, after: readFileSync(listFile, 'utf8') };
}
