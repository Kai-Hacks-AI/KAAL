// Engineering CI (CHG7): build the fix-less state of a hotfix from content.
//   node hotfix-fixless.mjs <repo> <base-sha>
// In the working tree of <repo> (the head), every element outside engineering/.kaal/15-defects/ that differs from <base-sha> is restored to its base version (an element the base lacks is removed);
// the Defect folders stay as they are on the head. Only the Defect(s) this pull request brings count (CHG7 amendment 3: a Defect folder with a record and a file that differs from the base); a previously closed Defect is ignored.
// Prints {defects: [<folder>], cases: [{guid, path, sha256}]}: the selected Defect folders and their verifying Cases (`verifies: [<Defect guid>]`, anywhere in the tree) before and after the restore.
// Exit 0 only if every Case sits directly in a selected Defect folder (the one place hotfix-verify judges) and is present and byte-identical in both states; otherwise 1 (a Case that differs between the two observations proves nothing); 3 error. Nothing is read from Git history: only contents.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { casesVerifying, defectsIn, selectedDefectFolders, walk } from './hotfix-lib.mjs';

const [, , repo, base] = process.argv;
if (!repo || !base) { console.error('usage: hotfix-fixless.mjs <repo> <base-sha>'); process.exit(3); }
const keep = 'engineering/.kaal/15-defects/';
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const sha = (t) => createHash('sha256').update(t).digest('hex');
const snapshot = (defects) => {
  const files = walk(repo);
  const guids = defects.flatMap((d) => defectsIn(join(repo, d)).map((x) => x.guid));
  return new Map(casesVerifying(files, guids).map((c) => [c.guid, { guid: c.guid, path: relative(repo, c.path), sha256: sha(c.text) }]));
};
try {
  const defects = selectedDefectFolders(repo, base, git);
  const before = snapshot(defects);
  const changed = git('diff', '--name-only', '--no-renames', base, 'HEAD').split('\n').filter((p) => p && !p.startsWith(keep));
  for (const p of changed) {
    const abs = join(repo, p);
    let text = null;
    try { text = execFileSync('git', ['-C', repo, 'show', `${base}:${p}`], { maxBuffer: 1 << 28 }); } catch { /* absent in the base */ }
    if (text === null) rmSync(abs, { force: true }); else { mkdirSync(dirname(abs), { recursive: true }); writeFileSync(abs, text); }
  }
  const after = snapshot(defects);
  const bad = [];
  // One discovery boundary (CHG7 amendment 4): hotfix-verify judges only the Case files directly in a selected Defect folder, so a verifying Case anywhere else would be observed but never judged.
  for (const c of before.values()) if (!defects.includes(dirname(c.path))) bad.push(`${c.guid}: ${c.path} verifies the Defect but is not directly in its Defect folder, so it would be observed and never judged`);
  for (const [g, c] of before) if (after.get(g)?.sha256 !== c.sha256) bad.push(`${g}: ${c.path} differs between the fix-less state and the head, or is missing`);
  console.log(JSON.stringify({ defects, cases: [...before.values()] }));
  for (const m of bad) console.error(m);
  if (defects.length === 0) { console.error('this pull request brings no Defect record (UNKNOWN)'); process.exit(2); }
  if (before.size === 0) { console.error('no Case verifies the Defect (UNKNOWN)'); process.exit(2); }
  process.exit(bad.length ? 1 : 0);
} catch (e) { console.error(e.message); process.exit(3); }
