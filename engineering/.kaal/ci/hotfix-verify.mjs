// Engineering CI (CHG7): judge the isolated verification of a hotfix from Observer reports.
//   node hotfix-verify.mjs <defect-folder> <reports-dir> [--expect red]
// The Defect's Cases are found by `verifies: [<Defect guid>]` in the Case files of <defect-folder> (DETECTS' definition); the known-red list is not read (it is empty on the head).
// <reports-dir> holds <guid>.json, a kaal-tests/observer@1 report per Case. Default: every Case must be GREEN (the head). With --expect red: every Case must be RED (the fix-less state).
// Exit (SHARES vocabulary): 0 as expected, executed and complete; 1 the other outcome, or a failed execution; 2 UNKNOWN (no Defect, no Case, a missing, unreadable or incomplete report); 3 error. UNKNOWN never passes.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { casesVerifying, defectsIn } from './hotfix-lib.mjs';

const args = process.argv.slice(2);
const red = args.includes('--expect') && args[args.indexOf('--expect') + 1] === 'red';
const [folder, dir] = args.filter((a, i) => a !== '--expect' && args[i - 1] !== '--expect');
if (!folder || !dir) { console.error('usage: hotfix-verify.mjs <defect-folder> <reports-dir> [--expect red]'); process.exit(3); }
const want = red ? 'RED' : 'GREEN';
const fail = [];
const unknown = [];
let defects;
let cases = [];
try {
  defects = defectsIn(folder);
  cases = casesVerifying(readdirSync(folder).map((f) => join(folder, f)), defects.map((d) => d.guid));
} catch (e) { console.error(`cannot read ${folder}: ${e.message}`); process.exit(3); }
if (defects.length === 0) unknown.push('no Defect record in the folder (UNKNOWN)');
if (cases.length === 0) unknown.push('no Case verifies the Defect, nothing to verify (UNKNOWN)');
for (const { guid } of cases) {
  const p = join(dir, `${guid}.json`);
  if (!existsSync(p)) { unknown.push(`${guid}: no report (UNKNOWN)`); continue; }
  let r;
  try { r = JSON.parse(readFileSync(p, 'utf8')); } catch { unknown.push(`${guid}: unreadable report (UNKNOWN)`); continue; }
  if (r?.schema !== 'kaal-tests/observer@1') { unknown.push(`${guid}: not an observer@1 report (UNKNOWN)`); continue; }
  if (r.complete !== true) { unknown.push(`${guid}: report is incomplete (UNKNOWN)`); continue; }
  const state = r.cases?.[guid];
  if (state === undefined) { unknown.push(`${guid}: report holds no outcome for it (UNKNOWN)`); continue; }
  if (r.execution?.[guid] !== 'succeeded') { fail.push(`${guid}: execution is ${r.execution?.[guid] ?? 'missing'}`); continue; }
  if (state === 'UNKNOWN') unknown.push(`${guid}: UNKNOWN`);
  else if (state !== want) fail.push(`${guid}: ${state}, expected ${want}`);
}
for (const m of [...fail, ...unknown]) console.error(m);
if (fail.length) process.exit(1);
if (unknown.length) process.exit(2);
console.log(`hotfix: Defect ${defects.map((d) => d.id).join(',')}: ${cases.length} Case(s) ${want}`);
