// Engineering CI (CHG7 amendment 3): the Defect folders this pull request brings, one per line, told by content against the base.
//   node hotfix-select.mjs <repo> <base-sha>
// Exit 0 with at least one folder; 2 (UNKNOWN) when the pull request brings no Defect record; 3 error. Same selection as hotfix-fixless.mjs.
import { execFileSync } from 'node:child_process';
import { selectedDefectFolders } from './hotfix-lib.mjs';

const [, , repo, base] = process.argv;
if (!repo || !base) { console.error('usage: hotfix-select.mjs <repo> <base-sha>'); process.exit(3); }
try {
  const dirs = selectedDefectFolders(repo, base, (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }));
  for (const d of dirs) console.log(d);
  if (dirs.length === 0) { console.error('this pull request brings no Defect record (UNKNOWN)'); process.exit(2); }
} catch (e) { console.error(e.message); process.exit(3); }
