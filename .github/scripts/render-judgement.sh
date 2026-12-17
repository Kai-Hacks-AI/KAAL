#!/usr/bin/env bash
# engineering/CHG67: renders the summary of `verify engineering workflows` from its one judgement file (the JSON result). Usage: render-judgement.sh <result.json>.
# One summary line, a table by capability and for Engineering (🟢 PASS, 🟡 UNKNOWN, 🔴 FAIL, · not judged yet), each capability's findings collapsed, and the fixed line for agents.
# It only reads. A result without the extended fields (capabilities, engineering, counts) is not rendered as a pass: exit 3 (ERROR, SHARES).
set -uo pipefail
file="${1:-}"
[ -f "$file" ] || { echo "ERROR: the judgement file cannot be read" >&2; exit 3; }
node --input-type=module - "$file" <<'JS'
import fs from 'node:fs';
let r;
try { r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); } catch { console.error('ERROR: the judgement file is not JSON'); process.exit(3); }
const arr = (v) => Array.isArray(v);
if (!r || typeof r !== 'object' || !arr(r.capabilities) || !arr(r.engineering) || !arr(r.findings) || !(r.tally ?? r.counts) || typeof (r.tally ?? r.counts) !== 'object' || typeof r.outcome !== 'string') { console.error('ERROR: the judgement lacks the fields the summary is rendered from (outcome, counts, capabilities, engineering, findings)'); process.exit(3); }
const light = (v) => ({ PASS: '🟢', UNKNOWN: '🟡', FAIL: '🔴' }[v] ?? '·');
const c = r.tally ?? r.counts;
const short = (x) => (typeof x === 'string' && x ? x.slice(0, 7) : 'unknown');
const rev = short(r.artifact ?? r.revision);
const out = [];
out.push(`### verify engineering workflows: ${r.outcome} — ${c.green ?? 0} of ${c.capabilities ?? r.capabilities.length} capabilities green; ${c.FAIL ?? 0} FAIL, ${c.UNKNOWN ?? 0} UNKNOWN, ${c.PASS ?? 0} PASS; revision ${rev}, judged by main ${short(r.judge)}`);
if (r.reason) out.push('', String(r.reason));
out.push('', `Delivery revision \`${r.artifact ?? r.revision ?? 'unknown'}\`, judged by the judge and the standard of main \`${r.judge ?? 'unknown'}\`. Reproduce: check both out and run \`bash <main>/.github/scripts/judge-workflows.sh --standard <main>/engineering/13-source/github/workflows/standard.md <delivery>\`.`);
out.push('', '| capability | workflow | conf | shape | lanes | other | overall |', '|---|:-:|:-:|:-:|:-:|:-:|:-:|');
for (const k of r.capabilities) out.push(`| ${k.capability} | ${['workflow', 'conf', 'shape', 'lanes', 'other', 'overall'].map((n) => light(k[n])).join(' | ')} |`);
out.push('', '| Engineering workflow | verdict | why |', '|---|:-:|---|');
for (const e of r.engineering) out.push(`| ${e.workflow} | ${light(e.verdict)} | ${String(e.reason ?? '').replace(/\|/g, '\\|')} |`);
const label = (f) => (f.item ? `item ${f.item}` : f.rule) + ': ' + (f.workflow ?? f.capability ?? 'repository');
const line = (f) => `- ${label(f)} (${f.verdict}) ${f.where?.file ?? 'repository'}${f.where?.job ? ' job ' + f.where.job : ''}${f.where?.step ? ' step ' + f.where.step : ''}: expected ${f.expected ?? '?'}; observed ${f.observed ?? f.reason ?? '?'}${f.standard?.link ? ' ([standard](' + f.standard.link + '))' : ''}`;
const block = (title, fs_) => { out.push('', '<details>', `<summary>${title}: ${fs_.length} finding${fs_.length === 1 ? '' : 's'}</summary>`, '', ...fs_.map(line), '', '</details>'); };
const open = r.findings.filter((f) => f.verdict !== 'PASS');
for (const k of r.capabilities) { const mine = open.filter((f) => f.owner === k.capability || f.capability === k.capability); if (mine.length) block(`${light(k.overall)} ${k.capability}`, mine); }
const names = new Set(r.capabilities.map((k) => k.capability));
const rest = open.filter((f) => !names.has(f.owner) && !names.has(f.capability));
if (rest.length) block('Engineering and unowned workflows', rest);
out.push('', 'For agents: the full judgement is the artifact workflow-judgement (workflow-judgement.json) of this run: fetch it with `gh run download <run id> -n workflow-judgement`; each finding names its standard item with a link into standard.md (engineering/13-source/github/workflows/standard.md), where it is, what was expected, what was observed and the owner.');
console.log(out.join('\n'));
JS
