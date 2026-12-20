#!/usr/bin/env bash
# PROVISIONAL (engineering/CHG59): facts about plans, never a judgement. Replaced by `kaal-plans verify|list|ready` once those are on main.
#   plans-facts.sh <root> <changed-paths-file>   facts about the changed plans of any 02-plans/ folder, and whether the delivery is plan-only
#   plans-facts.sh <root> --all                  the same facts for every plan of every planning scope (report only, writes nothing)
# Every line is `plans (provisional): ...`. Exit 0 except a usage error (1).
set -u
if [ "$#" -ne 2 ]; then echo "usage: plans-facts.sh <root> <changed-paths-file>|--all" >&2; exit 1; fi
[ -d "$1" ] || { echo "usage: plans-facts.sh <root> <changed-paths-file>|--all (root not found)" >&2; exit 1; }
[ "$2" = "--all" ] || [ -f "$2" ] || { echo "usage: plans-facts.sh <root> <changed-paths-file>|--all (list not found)" >&2; exit 1; }
if ! command -v node >/dev/null 2>&1; then echo 'plans (provisional): UNKNOWN (the reader could not run)'; exit 0; fi
node - "$1" "$2" <<'JS' || echo 'plans (provisional): UNKNOWN (the reader could not run)'
const fs = require('fs'), path = require('path');
const [root, arg] = process.argv.slice(2);
const L = (s) => `plans (provisional): ${s}`;
const lines = [];
const SCOPE = /(^|\/)02-plans\/([^/]+)\//;
let paths;
if (arg === '--all') {
  paths = [];
  const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === '.git' || e.name === 'node_modules') continue; const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(d, e.name), r); else if (SCOPE.test(r)) paths.push(r); } };
  walk(root, '');
} else paths = fs.readFileSync(arg, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const planPaths = paths.filter((p) => SCOPE.test(p));
if (!planPaths.length) lines.push(L('nothing to check (no planning scope touched)'));
else {
  const plans = [...new Set(planPaths.map((p) => { const m = /^(.*?(?:^|\/)02-plans\/[^/]+)\//.exec(p); return m ? m[1] + '/plan.md' : null; }).filter(Boolean))].sort();
  for (const pm of plans) {
    const dir = path.dirname(pm), abs = path.join(root, pm);
    if (!fs.existsSync(abs)) { lines.push(L(`${pm}: UNKNOWN (plan.md is not in the tree)`)); continue; }
    const text = fs.readFileSync(abs, 'utf8');
    const f = /^---\n([\s\S]*?)\n---/.exec(text);
    const get = (k) => { const m = f && new RegExp(`^${k}:\\s*(\\S+)\\s*$`, 'm').exec(f[1]); return m ? m[1] : null; };
    const id = get('id'), guid = get('guid');
    if (id && guid) lines.push(L(`${pm}: id ${id} guid ${guid}`)); else lines.push(L(`${pm}: frontmatter UNKNOWN (${f ? 'id or guid is missing' : 'no frontmatter'})`));
    const seen = new Set();
    for (const m of text.matchAll(/\]\(([^)\s]+\.test\.ts)\)/g)) { const c = m[1]; if (seen.has(c) || /^[a-z]+:/.test(c)) continue; seen.add(c); lines.push(L(`${pm}: case ${c} ${fs.existsSync(path.join(root, dir, c)) ? 'exists' : 'missing'}`)); }
    const bd = path.join(root, dir, 'blocks');
    if (fs.existsSync(bd)) for (const b of fs.readdirSync(bd).filter((n) => n.endsWith('.md')).sort()) {
      const h = /^# (.+)$/m.exec(fs.readFileSync(path.join(bd, b), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, ''));
      lines.push(L(`${pm}: block ${b.replace(/\.md$/, '')}: ${h ? h[1] : 'UNKNOWN (no heading)'}`));
    }
  }
  if (arg !== '--all') { const other = paths.length - planPaths.length; lines.push(L(other ? `delivery: mixed (${planPaths.length} plan paths, ${other} other paths)` : `delivery: plan-only (${planPaths.length} paths)`)); }
}
const out = lines.join('\n') + '\n'; process.stdout.write(out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
JS
