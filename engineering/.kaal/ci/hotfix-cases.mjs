// Engineering CI (CHG7): the Cases of the Defects a hotfix verifies.
//   node hotfix-cases.mjs <repo> [<base-sha>]
// Prints {defect, cases} for the union of every 15-defects/*/known-red.json in the head state and, when <base-sha> is given, in the base state.
// The base list matters: a fix removes its known-red entry, and its Cases must then be observed GREEN on the head. No Defect anywhere gives an empty list, which hotfix-verify.mjs
// reads as UNKNOWN; a flow-down of main, which names no Defect, is told apart earlier by hotfix-entry.mjs.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , repo, base] = process.argv;
if (!repo) { console.error('usage: hotfix-cases.mjs <repo> [<base-sha>]'); process.exit(3); }
const root = 'engineering/.kaal/15-defects';
const cases = new Set();
const defects = new Set();
const take = (name, text) => { try { const j = JSON.parse(text); for (const g of j.cases ?? []) cases.add(g); if (j.defect) defects.add(j.defect); } catch { console.error(`unreadable ${name}`); process.exit(3); } };
const dir = join(repo, root);
if (existsSync(dir)) for (const d of readdirSync(dir)) { const p = join(dir, d, 'known-red.json'); if (existsSync(p)) take(p, readFileSync(p, 'utf8')); }
if (base) {
  const files = execFileSync('git', ['-C', repo, 'ls-tree', '-r', '--name-only', base, '--', root], { encoding: 'utf8' }).split('\n').filter((f) => f.endsWith('/known-red.json'));
  for (const f of files) take(f, execFileSync('git', ['-C', repo, 'show', `${base}:${f}`], { encoding: 'utf8' }));
}
console.log(JSON.stringify({ defect: [...defects].join(','), cases: [...cases] }));
