// Engineering CI (CHG7): judge the isolated verification of a hotfix from Observer reports.
//   node hotfix-verify.mjs <known-red.json> <reports-dir>
// <known-red.json>: {defect, cases: [guid]}. <reports-dir>: <guid>.json, a kaal-tests/observer@1 report per Case.
// Exit (SHARES vocabulary): 0 every Defect Case GREEN, succeeded, report complete; 1 a Case is RED or its execution failed;
// 2 UNKNOWN (no Case to verify, a missing, unreadable or incomplete report); 3 error. Only the Defect's Cases are read; UNKNOWN never passes.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , listFile, dir] = process.argv;
if (!listFile || !dir) { console.error('usage: hotfix-verify.mjs <known-red.json> <reports-dir>'); process.exit(3); }
let list;
try { list = JSON.parse(readFileSync(listFile, 'utf8')); } catch (e) { console.error(`cannot read ${listFile}: ${e.message}`); process.exit(3); }
const cases = Array.isArray(list?.cases) ? list.cases : [];
const fail = [];
const unknown = [];
if (cases.length === 0) unknown.push('the Defect lists no Case, nothing to verify (UNKNOWN)');
for (const guid of cases) {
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
  else if (state !== 'GREEN') fail.push(`${guid}: ${state}`);
}
for (const m of [...fail, ...unknown]) console.error(m);
if (fail.length) process.exit(1);
if (unknown.length) process.exit(2);
console.log(`KAAL tests - hotfix: Defect ${list.defect ?? '?'}: ${cases.length} Case(s) GREEN`);
