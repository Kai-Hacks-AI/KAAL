#!/usr/bin/env bash
# engineering/CHG65: judges the live workflows of a repository root against the workflow standard (standard.md of that root).
# Usage: judge-workflows.sh <root>. Prints one JSON result {outcome, items, findings}. Exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR (SHARES).
# It only reads. It tolerates nothing: an existing violation is a FAIL finding, unreadable evidence is UNKNOWN, and a numbered item of the standard without a check is UNKNOWN.
set -uo pipefail
root="${1:-.}"
[ -d "$root" ] || { echo '{"outcome":"ERROR","items":[],"findings":[],"reason":"the root is not a folder"}'; exit 3; }
node --input-type=module - "$root" <<'JS'
import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2];
const done = (o) => { console.log(JSON.stringify(o)); process.exit({ PASS: 0, FAIL: 1, UNKNOWN: 2, ERROR: 3 }[o.outcome]); };
const std = path.join(root, 'engineering/13-source/github/workflows/standard.md');
const wfd = path.join(root, '.github/workflows');
if (!fs.existsSync(std) || !fs.existsSync(wfd)) done({ outcome: 'UNKNOWN', items: [], findings: [], reason: 'the standard or the workflows folder cannot be read' });
const numbered = fs.readFileSync(std, 'utf8').split('\n').filter((l) => /^\d+\. \*\*/.test(l)).map((l) => Number(l.split('.')[0]));
const checked = 13; // the items this judge has a check for; a later item stays UNKNOWN until a check and its Cases exist
const files = fs.readdirSync(wfd).filter((f) => /\.ya?ml$/.test(f)).sort();
const pk = path.join(root, 'packages');
const caps = fs.existsSync(pk) ? fs.readdirSync(pk).filter((d) => fs.statSync(path.join(pk, d)).isDirectory()).sort() : [];
// Ownership evidence: the `workflows` key of engineering.conf (Engineering-owned supporting workflows and prototypes).
const confPath = path.join(root, 'engineering/.kaal/config/engineering.conf');
let owned = null;
if (fs.existsSync(confPath)) { const m = fs.readFileSync(confPath, 'utf8').match(/^workflows *=(.*)$/m); if (m) owned = m[1].trim().split(/\s+/).filter(Boolean); }
const findings = [];
const judged = new Set();
const add = (f) => findings.push(f);
const fail = (workflow, item, reason) => add({ workflow, item, rule: 'item', verdict: 'FAIL', reason });
const isCap = (f) => caps.some((c) => f === c + '.yml');
for (const c of caps) {
  if (!files.includes(c + '.yml')) add({ capability: c, rule: 'workflow-missing', verdict: 'FAIL', reason: 'the capability has no wired workflow ' + c + '.yml' });
  const second = files.filter((f) => f.startsWith(c + '-') && !(owned || []).includes(f));
  for (const f of second) add({ capability: c, workflow: f, rule: 'workflow-second', verdict: 'FAIL', reason: 'a second workflow for the capability that Engineering does not own' });
  if (!fs.existsSync(path.join(root, '.github/.kaal/config', c.replace(/^kaal-/, '') + '.conf'))) add({ capability: c, rule: 'conf-missing', verdict: 'FAIL', reason: 'the capability has no conf in .github/.kaal/config' });
}
const src = path.join(root, 'engineering/13-source/github/workflows');
for (const f of files) {
  const w = fs.readFileSync(path.join(wfd, f), 'utf8');
  // Item 13: ownership.
  judged.add(13);
  if (!isCap(f)) {
    if (owned && owned.includes(f)) add({ workflow: f, item: 13, rule: 'workflow-owner', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' });
    else if (owned) { if (!caps.some((c) => f.startsWith(c + '-'))) add({ workflow: f, item: 13, rule: 'workflow-owner', verdict: 'FAIL', reason: 'owned by no capability and not listed as Engineering-owned' }); }
    else add({ workflow: f, item: 13, rule: 'workflow-owner', verdict: 'UNKNOWN', reason: 'the ownership evidence (the workflows key of engineering.conf) cannot be read' });
  }
  // Drift between the wired workflow and its source copy.
  const sp = path.join(src, f);
  if (fs.existsSync(sp) && fs.readFileSync(sp, 'utf8') !== w) add({ workflow: f, rule: 'workflow-drift', verdict: 'FAIL', reason: 'the wired workflow differs from its source copy' });
  if (!f.startsWith('kaal-')) continue;
  // Items that bind every KAAL workflow, whoever owns it: 1, 5, 10, 12.
  for (const n of [1, 5, 10, 12]) judged.add(n);
  if (/name:.*\$\{\{ *matrix\./.test(w) || (/matrix:/.test(w) && !/always\(\)/.test(w))) fail(f, 1, 'a row has a matrix name, or a matrix has no fixed-name aggregate that always runs');
  if (/continue-on-error/.test(w) || /\|\| true/.test(w)) fail(f, 5, 'a failure is swallowed (continue-on-error or || true)');
  if (!/^name: KAAL /m.test(w)) fail(f, 10, 'a workflow KAAL judges is named KAAL <name>');
  if (/packages\/[^ \n"']+\/(skills|13-source)\//.test(w)) fail(f, 12, 'a package is run by a repository source path');
  if (!isCap(f)) continue;
  // Items that bind a capability workflow: 2, 3, 4, 6, 7, 8, 9, 11.
  for (const n of [2, 3, 4, 6, 7, 8, 9, 11]) judged.add(n);
  const cap = f.replace(/\.ya?ml$/, '').replace(/^kaal-/, '');
  const C = cap.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  if (!(/decision=/.test(w) && /changed:/.test(w) && /files:/.test(w) && /rows:/.test(w) && /GITHUB_STEP_SUMMARY/.test(w) && w.includes('identify ' + cap + ' impact'))) fail(f, 2, 'identify ' + cap + ' impact does not state its decision as data and in a summary');
  if (!(/result=/.test(w) && ['outcome:', 'counts:', 'failed:', 'artifact:'].every((k) => w.includes(k)) && ['PASS', 'FAIL', 'UNKNOWN', 'ERROR'].every((k) => w.includes(k)))) fail(f, 3, 'the rows do not state their result with outcome, counts, failed and artifact');
  if (!(/result=\$result/.test(w) && /echo "\$result" \| jq/.test(w))) fail(f, 4, 'the summary is not written from the same value as the result output');
  if (/counts: *null/.test(w) && !(f === 'kaal-hosts.yml' && /evidence/.test(w))) fail(f, 6, 'counts: null outside the bounded exception of the installed HOSTS rows');
  if (/--test/.test(w) && !/rc=\$\?/.test(w)) fail(f, 7, 'a runner is used without capturing and judging its exit code');
  if (!['test:source', 'test:changes', 'test:releases'].every((k) => w.includes(k))) fail(f, 8, 'the rows do not run test:source, test:changes and test:releases');
  if (!['identify ' + cap + ' impact', 'prepare ' + cap, 'verify ' + cap + ' standard', 'open ' + cap + ' releases', 'open ' + cap + ' changes'].every((k) => w.includes(k))) fail(f, 9, 'the rows of the capability shape (item 9) are not all present by their fixed names');
  if (!(w.includes('KAAL_' + C + '_LANES') && w.includes('KAAL_' + C + '_BINDING') && w.includes('verify ' + cap + ' (proto)') && w.includes('verify ' + cap + ' (latest)'))) fail(f, 11, 'the lane rows and their flags (item 11) are not all present');
}
const items = numbered.map((n) => {
  const mine = findings.filter((f) => f.item === n);
  let verdict;
  if (n > checked) verdict = 'UNKNOWN';
  else if (mine.some((f) => f.verdict === 'FAIL')) verdict = 'FAIL';
  else if (mine.some((f) => f.verdict === 'UNKNOWN')) verdict = 'UNKNOWN';
  else verdict = judged.has(n) ? 'PASS' : 'UNKNOWN';
  return { item: n, verdict };
});
const any = (v) => findings.some((f) => f.verdict === v) || items.some((i) => i.verdict === v);
done({ outcome: any('FAIL') ? 'FAIL' : any('UNKNOWN') ? 'UNKNOWN' : 'PASS', items, findings });
JS
