// The tree facts of a collector, read as data (release/C122). Two folders are read and nothing in them is run: the default branch (the judge's side:
// the write map, the scripts of kaal-retro) and the collector as the pull request would leave it. The answers are the facts the judges of the ACT ask for. Git is not read here (lib/ starts no process); the changed paths are handed in.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { walk } from './tree.mjs';
import { changeIdOf, retrosOf } from './collector.mjs';

export const RETRO_SCRIPTS = 'packages/kaal-retro/skills/kaal-retro/scripts';
export const WRITE_MAP = 'engineering/release-management/05-src/phase/write-map.json';

const dirs = (p) => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);

// Engineering uses 02-changes after its ledger rename. Other capabilities use 00-changes.
const changesDir = (tree, root) => root === 'packages/kaal-engineering' && existsSync(join(tree, root, '02-changes'))
  ? '02-changes'
  : '00-changes';

export const capabilityRoots = (tree) => ['engineering', 'packages'].flatMap((top) => dirs(join(tree, top)).map((n) => `${top}/${n}`).filter((r) => existsSync(join(tree, r, changesDir(tree, r)))));

// Compare Change names across the two trees so a ledger rename does not make old Changes look new.
export function carriedFolders(main, collector, roots) {
  return roots.flatMap((root) => {
    const current = changesDir(collector, root);
    const previous = changesDir(main, root);
    return dirs(join(collector, root, current)).filter((d) => /^C\d+-./.test(d) && !existsSync(join(main, root, previous, d))).map((d) => {
      const dir = `${current}/${d}`;
      return { root, dir, id: changeIdOf(join(collector, root), dir) };
    });
  }).sort((a, b) => String(a.id).localeCompare(String(b.id), 'en', { numeric: true }));
}

// The facts: carried Changes, retros (as the demand judge and the verify judge read them), what the finder refused, the changed paths, the roots and the write map.
export async function readTree({ main, collector, changed, scripts = join(main, RETRO_SCRIPTS), mapFile = join(main, WRITE_MAP) }) {
  const roots = capabilityRoots(collector);
  const carried = carriedFolders(main, collector, roots);
  const { findRetros } = await import(pathToFileURL(join(scripts, 'find-retros.mjs')).href);
  const { judgeRetro } = await import(pathToFileURL(join(scripts, 'judge-retro.mjs')).href);
  const files = roots.flatMap((root) => walk(join(collector, root, '02-learnings/retros')).filter((f) => f.endsWith('.md')).map((f) => ({ path: relative(collector, f), text: readFileSync(f, 'utf8') })));
  const found = findRetros(files);
  return {
    carried,
    demandRetros: roots.flatMap((root) => retrosOf(join(collector, root))),
    retros: found.retros.map((r) => ({ path: r.path, reflects: r.reflects, form: judgeRetro(files.find((f) => f.path === r.path).text) })),
    refused: found.refused,
    changed,
    roots,
    map: JSON.parse(readFileSync(mapFile, 'utf8')),
  };
}

// The file Testing's `observe` wrote (release/C125), parsed. No path: undefined. A file that cannot be read or parsed: null, which the judge answers as not the contracted shape.
export function readEvidenceFile(path) {
  if (!path) return undefined;
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return null; }
}
