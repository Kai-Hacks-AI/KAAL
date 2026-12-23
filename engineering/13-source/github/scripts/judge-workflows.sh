#!/usr/bin/env bash
# engineering/CHG65: judges the live workflows of a repository root against the workflow standard (standard.md of that root).
# Usage: judge-workflows.sh [--standard <file>] <root>. The standard to judge by is the given file (main's, when CI judges a delivery) or else the root's own. Prints one JSON result {outcome, items, findings, capabilities, engineering, counts}: every finding carries the standard item and its link, where, expected, observed and owner (engineering/CHG67). Exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR (SHARES).
# It only reads. It tolerates nothing: an existing violation is a FAIL finding, unreadable evidence is UNKNOWN, and a numbered item of the standard without a check is UNKNOWN.
set -uo pipefail
standard=""; args=()
while [ $# -gt 0 ]; do case "$1" in --standard) standard="${2:-}"; shift 2 ;; *) args+=("$1"); shift ;; esac; done
root="${args[0]:-.}"
[ -d "$root" ] || { echo '{"outcome":"ERROR","items":[],"findings":[],"reason":"the root is not a folder"}'; exit 3; }
node --input-type=module - "$root" "$standard" <<'JS'
import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2];
const done = (o) => { console.log(JSON.stringify(o)); process.exit({ PASS: 0, FAIL: 1, UNKNOWN: 2, ERROR: 3 }[o.outcome]); };
const std = process.argv[3] || path.join(root, 'engineering/13-source/github/workflows/standard.md');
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

// Item 11: the aggregate row derives its verdict from the binding lanes by calling the one shared helper (derive-verdict.sh) with the binding and the result of every lane.
// The judge only reads: it runs no step of the judged workflow.
// true: the job declares an `outputs` key `outcome`; false: it declares no outputs or none named outcome; null: the declaration cannot be read.
const exportsOutcome = (text) => {
  const lines = text.split('\n'); const i = lines.findIndex((l) => /^ {4}(outputs|"outputs"|'outputs'):/.test(l));
  if (i < 0) return false;
  const rest = lines[i].replace(/^ {4}(outputs|"outputs"|'outputs'):/, '').replace(/\s+#.*$/, '').trim();
  const key = /^["']?outcome["']?\s*:/;
  if (rest === '') {
    // A block mapping: its keys sit at the indentation of its first line, whatever that is; a line indented otherwise (a mix, a tab) cannot be read.
    let n = 0; const keys = [];
    for (const l of lines.slice(i + 1)) {
      if (l.trim() === '' || /^\s*#/.test(l)) continue;
      const ind = l.match(/^( *)/)[1].length;
      if (/^\t/.test(l)) return null;
      if (ind <= 4) break;
      if (n === 0) n = ind;
      if (ind < n) return null;
      if (ind === n) keys.push(l.slice(n));
    }
    if (n === 0) return null;
    return keys.some((k) => key.test(k));
  }
  if (/^\{.*\}$/.test(rest)) return /[{,]\s*["']?outcome["']?\s*:/.test(rest);
  return null;
};
const aggregateProblem = (agg, lanes, C, wfText = '') => {
  if (!agg) return 'there is no aggregate row named verify <capability>';
  if (!/always\(\)/.test(agg.text)) return 'the aggregate row does not always run';
  const call = agg.text.split('\n').find((l) => /derive-verdict\.sh/.test(l));
  if (!call) return 'the aggregate row does not call the shared helper derive-verdict.sh';
  if (!/--binding +"?\$\{?[A-Za-z_][A-Za-z0-9_]*\}?"?/.test(call)) return 'the aggregate row does not pass the binding to the helper';
  const bindVar = (call.match(/--binding +"?\$\{?([A-Za-z_][A-Za-z0-9_]*)/) || [])[1];
  if (!new RegExp('^ +' + bindVar + ': *\\$\\{\\{ *vars\\.KAAL_' + C + '_BINDING *\\}\\} *$', 'm').test(agg.text)) return 'the binding the helper gets is not KAAL_' + C + '_BINDING';
  for (const j of lanes) {
    const lane = j.name.replace(/^.*\((.*)\)$/, '$1');
    if (!new RegExp('\\b' + lane + '=\\$\\{\\{ *needs\\.' + j.id + '\\.result *\\}\\}').test(call)) return 'the helper is not given the result of the lane ' + j.name;
    // Whether the lane exports `outcome` must be established; a declaration this judge cannot read (an alias, an expression, a flow mapping that is not a plain map) is not read as "exports nothing".
    const ex = exportsOutcome(j.text);
    if (ex === null) return { verdict: 'UNKNOWN', reason: 'it cannot be established whether the lane ' + j.name + ' exports its outcome: its outputs declaration is not a plain block or inline mapping' };
    if (ex && !new RegExp('\\b' + lane + '=\\$\\{\\{ *needs\\.' + j.id + '\\.result *\\}\\}/\\$\\{\\{ *needs\\.' + j.id + '\\.outputs\\.outcome *\\}\\}').test(call)) return 'the helper is not given the own outcome of the lane ' + j.name + ' (needs.' + j.id + '.outputs.outcome), which the lane exports';
  }
  // The helper's verdict must decide the job: its exit status is the step's (FAIL, UNKNOWN and ERROR all exit non-zero, and the default shell of a run step stops on it).
  if (/\bset \+e\b/.test(agg.text)) return 'errexit is switched off in the aggregate row, so the helper verdict can be ignored';
  const cmd = call.replace(/^\s*-?\s*run:\s*\|?\s*/, '').trim();
  if (/\|\|/.test(cmd)) return 'the exit status of the helper is discarded (||)';
  if (/^(if|while|until)\b/.test(cmd) || /^!\s/.test(cmd)) return 'the helper is used as a condition or negated, so its verdict does not decide the job';
  if (/\$\(|`/.test(cmd.split('derive-verdict.sh')[0]) || /\|/.test(cmd)) return { verdict: 'UNKNOWN', reason: 'the helper result is captured or piped, so it cannot be shown to decide the job' };
  // Propagation: the effective shell (step, then job defaults, then workflow defaults) decides whether the exit status of the helper reaches the job.
  const al = agg.text.split('\n');
  const ci = al.findIndex((l) => /derive-verdict\.sh/.test(l));
  const dash = (l) => /^ {6}- /.test(l);
  let a = ci; while (a > 0 && !dash(al[a])) a--;
  let b = ci + 1; while (b < al.length && !dash(al[b])) b++;
  const step = al.slice(a, b).join('\n');
  if (/continue-on-error: *(true|\$\{\{)/.test(step)) return 'the step that calls the helper has continue-on-error, so its verdict is discarded';
  const shellIn = (t) => { const m = t.match(/^\s+(?:- )?shell: *(.+?) *$/m); return m ? m[1].replace(/^["']|["']$/g, '') : null; };
  const jobHead = al.slice(0, al.findIndex((l) => /^ {4}steps:/.test(l)) + 1).join('\n');
  const wfHead = wfText.split('\n').slice(0, Math.max(0, wfText.split('\n').findIndex((l) => /^jobs:/.test(l)))).join('\n');
  const defShell = (t) => { const m = t.match(/defaults:\s*\n\s+run:\s*\n(?:\s+[a-z-]+:.*\n)*?\s+shell: *(.+?) *$/m); return m ? m[1].replace(/^["']|["']$/g, '') : null; };
  const shell = shellIn(step) ?? defShell(jobHead) ?? defShell(wfHead);
  if (shell !== null && !/^(bash|sh)$/.test(shell)) {
    const errexit = /(^|\s)-[A-Za-z]*e[A-Za-z]*(\s|$)/.test(shell) || /-o +errexit/.test(shell);
    if (/\{0\}/.test(shell) && errexit) return '';
    const own = al[ci]; const runInline = /run:/.test(own);
    const ind = own.match(/^ */)[0].length;
    const after = []; if (!runInline) for (let k = ci + 1; k < b; k++) { if (al[k].trim() === '') continue; if (al[k].match(/^ */)[0].length < ind) break; if (!/^\s*#/.test(al[k])) after.push(al[k]); }
    if (/\{0\}/.test(shell) && after.length) return 'the custom shell ' + shell + ' does not stop on the failing helper and a command follows it, so its exit status is masked';
    return { verdict: 'UNKNOWN', reason: 'the shell ' + shell + ' is not shown to propagate the exit status of the helper to the job' };
  }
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
  // Item 11: lane rows behind the flag, and an aggregate row that calls the shared helper with the binding and every lane result.
  const jobs = jobsOf(c);
  const lanes = jobs.filter((j) => /^verify .+ \((proto|next|latest)\)$/.test(j.name) && j.name.startsWith('verify ' + cap + ' ('));
  const agg = jobs.find((j) => j.name === 'verify ' + cap);
  const lanesOk = lanes.length >= 2 && lanes.every((j) => j.text.includes('KAAL_' + C + '_LANES'));
  const why = lanesOk ? aggregateProblem(agg, lanes, C, c) : 'the lane rows behind KAAL_' + C + '_LANES are not all present';
  if (why) { if (typeof why === 'string') fail(f, 11, why); else add({ workflow: f, item: 11, rule: 'item', verdict: why.verdict, reason: why.reason }); }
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
// CHG67: the same judgement, extended so that a table by capability can be rendered and an agent can follow a finding: the standard item and its link, where, expected, observed and the owner.
const stdLines = fs.readFileSync(std, 'utf8').split('\n');
const stdRel = 'engineering/13-source/github/workflows/standard.md';
const lineOf = (n) => { const i = stdLines.findIndex((l) => l.startsWith(n + '. **')); return i < 0 ? null : i + 1; };
const titleOf = (n) => { const l = stdLines.find((x) => x.startsWith(n + '. **')) || ''; const m = l.match(/^\d+\. \*\*(.*?)\*\*/); return m ? m[1] : 'item ' + n; };
const ruleItem = { 'workflow-missing': 13, 'workflow-second': 13, 'workflow-owner': 13, 'workflow-drift': 13, 'conf-missing': 9 };
const structural = ['workflow-missing', 'conf-missing', 'workflow-drift'];
const capOf = (f) => f.capability || caps.find((c) => f.workflow === c + '.yml') || null;
for (const f of findings) {
  const n = f.item ?? ruleItem[f.rule] ?? null;
  const cap = capOf(f);
  f.standard = { item: n, link: n && lineOf(n) ? stdRel + '#L' + lineOf(n) : null };
  const file = f.workflow ? '.github/workflows/' + f.workflow : f.rule === 'conf-missing' ? '.github/.kaal/config/' + cap.replace(/^kaal-/, '') + '.conf' : cap ? '.github/workflows/' + cap + '.yml' : null;
  f.where = { file, job: null, step: null };
  if (f.rule === 'workflow-missing') { f.expected = 'a wired workflow ' + cap + '.yml'; f.observed = 'none'; }
  else if (f.rule === 'conf-missing') { f.expected = 'a conf ' + f.where.file; f.observed = 'none'; }
  else if (f.rule === 'workflow-drift') { f.expected = 'the wired workflow is a byte-identical copy of its source copy under engineering/13-source/github/workflows'; f.observed = f.reason; }
  else { f.expected = n ? titleOf(n) : f.reason; f.observed = f.reason; }
  f.owner = cap || (f.workflow && owned && owned.includes(f.workflow) ? 'engineering' : null);
}
const worst = (vs) => vs.includes('FAIL') ? 'FAIL' : vs.includes('UNKNOWN') ? 'UNKNOWN' : vs.length ? 'PASS' : 'NOT_JUDGED';
const unestablished = new Set(items.filter((i) => i.verdict === 'UNKNOWN' && !findings.some((f) => f.item === i.item)).map((i) => i.item));
const capabilities = caps.map((c) => {
  const mine = findings.filter((f) => capOf(f) === c);
  const has = files.includes(c + '.yml');
  // Green needs positive evidence for every applicable item: an item that is UNKNOWN with no finding at all (no check, or nothing judged) makes the column UNKNOWN, never PASS.
  const itemIn = (list) => has ? worst(mine.filter((f) => !structural.includes(f.rule) && list.includes(f.standard.item)).map((f) => f.verdict).concat(list.some((n) => unestablished.has(n)) ? 'UNKNOWN' : 'PASS')) : 'NOT_JUDGED';
  const workflow = has ? worst(mine.filter((f) => f.rule === 'workflow-drift').map((f) => f.verdict).concat('PASS')) : 'FAIL';
  const conf = worst(mine.filter((f) => f.rule === 'conf-missing').map((f) => f.verdict).concat('PASS'));
  const shape = itemIn([2, 3, 4, 8, 9]);
  const lanes = itemIn([11]);
  const other = itemIn(numbered.filter((n) => ![2, 3, 4, 8, 9, 11].includes(n)));
  const overall = worst([workflow, conf, shape, lanes, other, ...mine.map((f) => f.verdict)].filter((v) => v !== 'NOT_JUDGED'));
  return { capability: c, workflow, conf, shape, lanes, other, overall };
});
const engineering = files.filter((f) => !isCap(f)).map((f) => {
  const mine = findings.filter((x) => x.workflow === f && !capOf(x));
  const bad = mine.find((x) => x.verdict !== 'PASS') || mine[0];
  const v = worst(mine.map((x) => x.verdict));
  return { workflow: f, verdict: v === 'NOT_JUDGED' ? 'PASS' : v, reason: bad ? bad.reason : 'nothing found' };
});
const count = (v) => findings.filter((f) => f.verdict === v).length;
const counts = { FAIL: count('FAIL'), UNKNOWN: count('UNKNOWN'), PASS: count('PASS'), findings: findings.length, capabilities: capabilities.length, green: capabilities.filter((c) => c.overall === 'PASS').length };
done({ outcome: any('FAIL') ? 'FAIL' : any('UNKNOWN') ? 'UNKNOWN' : 'PASS', items, findings, capabilities, engineering, counts });
JS
