#!/usr/bin/env bash
# engineering/CHG65: judges the live workflows of a repository root against the workflow standard (standard.md of that root).
# Usage: judge-workflows.sh <root>. Prints one JSON result {outcome, items, findings}. Exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR (SHARES).
# It only reads. It tolerates nothing: an existing violation is a FAIL finding, unreadable evidence is UNKNOWN, and a numbered item of the standard without a check is UNKNOWN.
set -uo pipefail
root="${1:-.}"
[ -d "$root" ] || { echo '{"outcome":"ERROR","items":[],"findings":[],"reason":"the root is not a folder"}'; exit 3; }
node --input-type=module - "$root" <<'JS'
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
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

// Item 11, by behaviour: the aggregate's own `run` step is executed against fake lane results (the environment is faked, the behaviour is the workflow's).
// It runs in an empty temporary folder with a minimal environment and a time limit, and it is the only step of the judged workflow that is run.
const aggregateProblem = (agg, lanes, C) => {
  if (!agg) return 'there is no aggregate row named verify <capability>';
  if (!/always\(\)/.test(agg.text)) return 'the aggregate row does not always run';
  const env = {};
  for (const m of agg.text.matchAll(/^ +([A-Za-z_][A-Za-z0-9_]*): *\$\{\{ *(.+?) *\}\} *$/gm)) env[m[1]] = m[2];
  const bindVar = Object.keys(env).find((k) => env[k].includes('KAAL_' + C + '_BINDING'));
  if (!bindVar) return 'the aggregate row does not read KAAL_' + C + '_BINDING';
  const laneVar = {};
  for (const j of lanes) { const k = Object.keys(env).find((e) => env[e].replace(/\s/g, '') === 'needs.' + j.id + '.result'); if (!k) return 'the aggregate row does not read the result of the lane ' + j.name; laneVar[j.name.replace(/^.*\((.*)\)$/, '$1')] = k; }
  const run = agg.text.match(/^ +- run: *\|\n((?: {10,}.*\n?)+)/m);
  if (!run) return 'the aggregate row has no run step that derives its verdict';
  const script = run[1].split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
  const names = Object.keys(laneVar); const bound = names.includes('proto') ? 'proto' : names[0];
  const scenarios = [
    { say: 'an advisory lane failing must not decide while the binding lane succeeds', binding: bound, res: (n) => (n === bound ? 'success' : 'failure'), expect: 'PASS' },
    { say: 'a failing binding lane must be FAIL', binding: bound, res: (n) => (n === bound ? 'failure' : 'success'), expect: 'FAIL' },
    { say: 'a binding lane with no evidence must be UNKNOWN', binding: bound, res: (n) => (n === bound ? 'skipped' : 'success'), expect: 'UNKNOWN' },
    { say: 'no binding lane must be UNKNOWN', binding: '', res: () => 'success', expect: 'UNKNOWN' },
  ];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-agg-'));
  try {
    for (const sc of scenarios) {
      const e = { PATH: '/usr/bin:/bin', [bindVar]: sc.binding };
      for (const n of names) e[laneVar[n]] = sc.res(n);
      const r = spawnSync('bash', ['-c', script + '\nprintf "\\n__outcome=%s" "${outcome:-}"'], { env: e, cwd: dir, encoding: 'utf8', timeout: 5000 });
      const got = (r.stdout || '').match(/__outcome=(\w*)\s*$/);
      if (!got || got[1] !== sc.expect) return 'the aggregate does not derive its verdict from the binding lanes: ' + sc.say + ' (expected ' + sc.expect + ', got ' + (got && got[1] ? got[1] : 'no outcome') + ')';
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  return '';
};
const findings = [];
const judged = new Set();
const add = (f) => findings.push(f);
const fail = (workflow, item, reason) => add({ workflow, item, rule: 'item', verdict: 'FAIL', reason });
const isCap = (f) => caps.some((c) => f === c + '.yml');
// The code of a workflow without its comments: a fact stated only in a comment is not a fact of the workflow.
const stripComments = (w) => w.split('\n').filter((l) => !/^\s*#/.test(l)).map((l) => l.replace(/(^|\s)#(?!\{)[^'"\n]*$/, '')).join('\n');
// The jobs of a workflow: id, name and text of each block (two-space indented keys under jobs:).
const jobsOf = (w) => {
  const out = []; let cur = null; let inJobs = false;
  for (const l of w.split('\n')) {
    if (/^jobs:\s*$/.test(l)) { inJobs = true; continue; }
    if (inJobs && /^\S/.test(l)) inJobs = false;
    const m = inJobs && l.match(/^  ([A-Za-z0-9_-]+):\s*$/);
    if (m) { cur = { id: m[1], name: '', text: '' }; out.push(cur); continue; }
    if (cur) { cur.text += l + '\n'; const n = l.match(/^    name: *(.*)$/); if (n) cur.name = n[1].trim(); }
  }
  return out;
};
for (const c of caps) {
  if (!files.includes(c + '.yml')) add({ capability: c, rule: 'workflow-missing', verdict: 'FAIL', reason: 'the capability has no wired workflow ' + c + '.yml' });
  const second = files.filter((f) => f.startsWith(c + '-') && !(owned || []).includes(f));
  for (const f of second) add({ capability: c, workflow: f, item: 13, rule: 'workflow-second', verdict: 'FAIL', reason: 'a second workflow for the capability that Engineering does not own' });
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
  // Items that bind every KAAL workflow, whoever owns it: 1, 5, 10, 12. They read the code, comments removed.
  const c = stripComments(w);
  for (const n of [1, 5, 10, 12]) judged.add(n);
  if (/name:.*\$\{\{ *matrix\./.test(c) || (/matrix:/.test(c) && !/always\(\)/.test(c))) fail(f, 1, 'a row has a matrix name, or a matrix has no fixed-name aggregate that always runs');
  if (/continue-on-error: *true/.test(c)) fail(f, 5, 'a failure is concealed by continue-on-error');
  for (const l of c.split('\n')) {
    if (!/\|\| *true\b/.test(l)) continue;
    // A concealed failure: || true after a runner or a verification. A harmless extraction (grep, jq, sed, git show ...) is accepted. Anything else cannot be classified: UNKNOWN.
    // A failure reporter whose line still exits non-zero (`... || true; echo ::error; exit 1`) conceals nothing: the job fails anyway.
    if (/\bexit +[1-9]/.test(l.slice(l.indexOf('|| true')))) continue;
    if (/(--test|npm +(run +)?test|kaal-tests|packages-tool\.sh|route-line\.sh|\bverify\b|\bobserve\b)/.test(l)) fail(f, 5, 'a runner or verification is followed by || true: ' + l.trim().slice(0, 100));
    else if (!/\b(grep|jq|sed|head|tail|cut|awk|wc|sort|ls|cat|echo|test|git +(show|rev-parse|diff|log|ls-tree))\b/.test(l)) add({ workflow: f, item: 5, rule: 'item', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified as harmless or concealing: ' + l.trim().slice(0, 100) });
  }
  if (!/^name: KAAL /m.test(c)) fail(f, 10, 'a workflow KAAL judges is named KAAL <name>');
  if (/packages\/[^ \n"']+\/(skills|13-source)\//.test(c)) fail(f, 12, 'a package is run by a repository source path');
  if (!isCap(f)) continue;
  // Items that bind a capability workflow: 2, 3, 4, 6, 7, 8, 9, 11.
  for (const n of [2, 3, 4, 6, 7, 8, 9, 11]) judged.add(n);
  const cap = f.replace(/\.ya?ml$/, '').replace(/^kaal-/, '');
  const C = cap.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  // A construction: the assignment `name=$(` up to the line that writes it to the output.
  const span = (key) => { const i = c.indexOf(key + '=$('); if (i < 0) return ''; const j = c.indexOf('echo "' + key + '=$' + key + '"', i); return j < 0 ? '' : c.slice(i, j); };
  const dec = span('decision'); const res = span('result');
  if (!(dec && ['changed:', 'files:', 'rows:'].every((k) => dec.includes(k)) && /GITHUB_STEP_SUMMARY/.test(c) && c.includes('identify ' + cap + ' impact'))) fail(f, 2, 'identify ' + cap + ' impact does not state its decision as data (changed, files, rows) and in a summary');
  if (!(res && ['outcome:', 'counts:', 'failed:', 'artifact:'].every((k) => res.includes(k)) && ['PASS', 'FAIL', 'UNKNOWN', 'ERROR'].every((k) => c.includes(k)))) fail(f, 3, 'the rows do not construct their result with outcome, counts, failed and artifact, and the four outcomes');
  if (!(/echo "result=\$result"/.test(c) && /echo "\$result" \| jq/.test(c))) fail(f, 4, 'the summary is not written from the same value as the result output');
  if (/counts"?: *null/.test(c) && !(f === 'kaal-hosts.yml' && /evidence/.test(c))) fail(f, 6, 'counts: null outside the bounded exception of the installed HOSTS rows');
  // Item 7: a runner's exit code is captured and then decides the verdict.
  if (/--test/.test(c) && !(/rc=\$\?/.test(c) && /(\[ +"?\$\{?rc\b[^\]]*\]|case +"?\$\{?rc\b)/.test(c))) fail(f, 7, 'a runner is used without capturing its exit code and letting it decide the verdict');
  if (!['test:source', 'test:changes', 'test:releases'].every((k) => c.includes(k))) fail(f, 8, 'the rows do not run test:source, test:changes and test:releases');
  if (!['identify ' + cap + ' impact', 'prepare ' + cap, 'verify ' + cap + ' standard', 'open ' + cap + ' releases', 'open ' + cap + ' changes'].every((k) => c.includes(k))) fail(f, 9, 'the rows of the capability shape (item 9) are not all present by their fixed names');
  // Item 11: lane rows behind the flag, and an aggregate row whose own step derives the verdict from the binding lanes.
  const jobs = jobsOf(c);
  const lanes = jobs.filter((j) => /^verify .+ \((proto|next|latest)\)$/.test(j.name) && j.name.startsWith('verify ' + cap + ' ('));
  const agg = jobs.find((j) => j.name === 'verify ' + cap);
  const lanesOk = lanes.length >= 2 && lanes.every((j) => j.text.includes('KAAL_' + C + '_LANES'));
  const why = lanesOk ? aggregateProblem(agg, lanes, C) : 'the lane rows behind KAAL_' + C + '_LANES are not all present';
  if (why) fail(f, 11, why);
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
