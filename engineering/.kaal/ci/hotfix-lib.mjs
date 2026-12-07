// Engineering CI (CHG7): shared reading of a Defect record and its verifying Cases, as DETECTS defines them.
// A Defect record is a *.md in a Defect folder whose frontmatter has `id: BUG<n>` and a `guid`. A verifying Case is a *.case.test.ts whose frontmatter `verifies: [...]` lists the Defect guid.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const frontmatter = (text) => {
  const m = /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(text);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const v = kv[2].trim();
    out[kv[1]] = v.startsWith('[') ? v.slice(1, v.lastIndexOf(']')).split(',').map((s) => s.trim()).filter(Boolean) : v;
  }
  return out;
};

export const walk = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    if (n === '.git' || n === 'node_modules') continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};

// The Defect records (id BUG<n>, guid) found directly in <folder>.
export const defectsIn = (folder) => readdirSync(folder).filter((f) => f.endsWith('.md')).map((f) => frontmatter(readFileSync(join(folder, f), 'utf8'))).filter((fm) => fm && /^BUG\d+$/.test(fm.id ?? '') && fm.guid).map((fm) => ({ id: fm.id, guid: fm.guid }));

// The verifying Cases among <files>: {guid, path, text} of every *.case.test.ts that lists one of <defectGuids> under `verifies`.
export const casesVerifying = (files, defectGuids) => files.filter((f) => f.endsWith('.case.test.ts')).flatMap((path) => {
  const text = readFileSync(path, 'utf8');
  const fm = frontmatter(text);
  return fm?.guid && (fm.verifies ?? []).some((g) => defectGuids.includes(g)) ? [{ guid: fm.guid, path, text }] : [];
});

// The Defect folders this pull request brings (CHG7 amendment 3): a folder under 15-defects/ that holds a Defect record and has any file differing between <base> and the head.
// Told by content only. `repo` is the working tree of the head; `git` is used to list the differing paths.
export const selectedDefectFolders = (repo, base, git) => {
  const root = 'engineering/.kaal/15-defects/';
  const dirs = new Set(git('diff', '--name-only', '--no-renames', base, 'HEAD', '--', root).split('\n').filter(Boolean).map((p) => p.slice(0, p.indexOf('/', root.length))).filter((d) => d.length > root.length));
  return [...dirs].filter((d) => { try { return defectsIn(join(repo, d)).length > 0; } catch { return false; } }).sort();
};
