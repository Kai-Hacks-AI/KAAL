// Engineering CI (CHG7): which kind of entry into `hotfixing` is this? Told by content, per config/hotfixing-entries.json.
//   node hotfix-entry.mjs <repo> <base-sha> <main-ref>
// Prints {kind, paths}. kind `flow-down`: at least one element differs between the base state and the head state, and every differing element equals main's
// version (absent on both sides counts as equal): main flowing down needs no Defect. kind `hotfix-admission`: some differing element is not main's version, so a Defect is needed.
// kind `none` (exit 2, UNKNOWN): nothing differs. Exit 3: error. Only element contents are compared; the branch, the PR and the ancestry decide nothing.
import { execFileSync } from 'node:child_process';

const [, , repo, base, mainRef] = process.argv;
if (!repo || !base || !mainRef) { console.error('usage: hotfix-entry.mjs <repo> <base-sha> <main-ref>'); process.exit(3); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
const blob = (rev, path) => { try { return git('rev-parse', '--verify', '-q', `${rev}:${path}`).trim(); } catch { return null; } };
let paths;
try { paths = git('diff', '--name-only', '--no-renames', base, 'HEAD').split('\n').filter(Boolean); } catch (e) { console.error(e.message); process.exit(3); }
if (paths.length === 0) { console.log(JSON.stringify({ kind: 'none', paths: [] })); process.exit(2); }
const notMain = paths.filter((p) => blob('HEAD', p) !== blob(mainRef, p));
console.log(JSON.stringify({ kind: notMain.length === 0 ? 'flow-down' : 'hotfix-admission', paths: notMain.length ? notMain : paths }));
