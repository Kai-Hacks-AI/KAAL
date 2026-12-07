// Engineering CI (CHG3): judge the observer reports of the affected packages.
//   node tests-gate.mjs <affected-file> <reports-dir> [<dedicated-verification.json>]
// <affected-file>: one package name per line. <reports-dir>: <package>.json, a kaal-tests/observer@1 report each.
// Exit 0 only when every affected package has a report that is complete and non-empty, with every execution `succeeded` and every outcome GREEN.
// A package whose dependency installation failed has a `<package>.install-failed` marker: UNKNOWN, any report beside it is ignored (engineering/CHG5 GAP2).
// A package listed in dedicated-verification.json (default: beside this script) is verified by its own workflow and job: the gate names that job and does not judge the package (engineering/CHG16). Nothing is waived.
// Anything else (RED, UNKNOWN, empty, incomplete, failed, missing or unreadable report) exits 1 with the reasons. UNKNOWN is never a pass.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , affectedFile, dir, dedicatedFile = new URL('./dedicated-verification.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')] = process.argv;
if (!affectedFile || !dir) { console.error('usage: tests-gate.mjs <affected-file> <reports-dir>'); process.exit(3); }
const affected = readFileSync(affectedFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
let dedicated = {};
try { dedicated = JSON.parse(readFileSync(dedicatedFile, 'utf8')).packages ?? {}; } catch { /* no list: every package is judged here */ }
const problems = [];
let judged = 0;
for (const pkg of affected) {
  if (Object.hasOwn(dedicated, pkg)) { console.log(`${pkg}: verified by ${dedicated[pkg]}, not judged here`); continue; }
  judged += 1;
  if (existsSync(join(dir, `${pkg}.install-failed`))) { problems.push(`${pkg}: dependency installation failed, no verdict (UNKNOWN)`); continue; }
  const p = join(dir, `${pkg}.json`);
  if (!existsSync(p)) { problems.push(`${pkg}: no report (UNKNOWN)`); continue; }
  let r;
  try { r = JSON.parse(readFileSync(p, 'utf8')); } catch { problems.push(`${pkg}: unreadable report (UNKNOWN)`); continue; }
  const cases = r && typeof r.cases === 'object' && r.cases ? r.cases : {};
  const exec = r && typeof r.execution === 'object' && r.execution ? r.execution : {};
  const ids = Object.keys(cases);
  if (r?.schema !== 'kaal-tests/observer@1') problems.push(`${pkg}: not an observer@1 report`);
  if (r?.complete !== true) problems.push(`${pkg}: report is incomplete (UNKNOWN)`);
  if (ids.length === 0) problems.push(`${pkg}: report holds no Case (UNKNOWN)`);
  for (const id of ids) {
    if (cases[id] !== 'GREEN') problems.push(`${pkg}: Case ${id} is ${cases[id]}`);
    if (exec[id] !== 'succeeded') problems.push(`${pkg}: Case ${id} execution is ${exec[id] ?? 'missing'}`);
  }
}
if (problems.length) { for (const m of problems) console.error(m); process.exit(1); }
console.log(`KAAL tests: ${judged} package(s) verified, all Cases GREEN`);
