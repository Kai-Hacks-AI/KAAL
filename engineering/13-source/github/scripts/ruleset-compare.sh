#!/usr/bin/env bash
# engineering/CHG68: compares the EFFECTIVE rules of branches before and after a ruleset change. Read-only: it reads files only and writes nothing, anywhere.
# Usage: ruleset-compare.sh <before-dir> <after-dir> --branch <name> [--branch <name>]... [--all-families] [--equivalence <file>]
# Each dir holds one file per branch (slashes become __, e.g. kaal__engineering__x.json) with the answer of GET /repos/{o}/{r}/rules/branches/<branch> (a list of rules, each with its ruleset_id).
# An overlap (one rule supplied by several rulesets) is read as ONE effective rule. A rule that is missing or weaker after is FAIL; stricter or extra is not a failure. A branch or answer that cannot be read is UNKNOWN,
# main without a collector (or the reverse) is UNKNOWN, with --all-families so is a missing wiring or hotfixing branch, and a required check satisfied only through an equivalence not demonstrated is UNKNOWN (never PASS).
# Prints {outcome, branches:[{branch, gaps, unknown}]}; exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR (SHARES).
set -uo pipefail
before=""; after=""; branches=(); all=false; eqf=""
pos=()
while [ $# -gt 0 ]; do case "$1" in --branch) branches+=("${2:-}"); shift 2 ;; --all-families) all=true; shift ;; --equivalence) eqf="${2:-}"; shift 2 ;; *) pos+=("$1"); shift ;; esac; done
before="${pos[0]:-}"; after="${pos[1]:-}"
[ -n "$before" ] && [ -n "$after" ] && [ "${#branches[@]}" -gt 0 ] || { echo '{"outcome":"ERROR","reason":"usage: ruleset-compare.sh <before-dir> <after-dir> --branch <name> ..."}'; exit 3; }
node --input-type=module - "$before" "$after" "$all" "$eqf" "${branches[@]}" <<'JS'
import fs from 'node:fs';
import path from 'node:path';
const [before, after, all, eqf, ...branches] = process.argv.slice(2);
const read = (dir, b) => { try { const v = JSON.parse(fs.readFileSync(path.join(dir, b.replace(/\//g, '__') + '.json'), 'utf8')); return Array.isArray(v) ? v : null; } catch { return null; } };
let equiv = {};
if (eqf) { try { for (const e of JSON.parse(fs.readFileSync(eqf, 'utf8')).equivalents ?? []) equiv[e.old] = e; } catch { console.log(JSON.stringify({ outcome: 'UNKNOWN', branches: [], reason: 'the equivalence file cannot be read' })); process.exit(2); } }
// One effective rule per type: the strongest of what the rulesets supply together.
const effective = (rules) => {
  const out = {};
  for (const r of rules) {
    const p = r.parameters, t = r.type;
    if (!(t in out)) { out[t] = p ? JSON.parse(JSON.stringify(p)) : true; if (t === 'pull_request') out[t].allowed_merge_methods = [...(p.allowed_merge_methods ?? [])]; continue; }
    const o = out[t];
    if (t === 'pull_request') {
      o.required_approving_review_count = Math.max(o.required_approving_review_count ?? 0, p.required_approving_review_count ?? 0);
      for (const k of ['dismiss_stale_reviews_on_push', 'require_code_owner_review', 'require_extra_approval_for_unattributed_changes', 'required_review_thread_resolution']) o[k] = !!(o[k] || p[k]);
      o.allowed_merge_methods = o.allowed_merge_methods.filter((m) => (p.allowed_merge_methods ?? []).includes(m));
    } else if (t === 'required_status_checks') {
      const have = new Set(o.required_status_checks.map((c) => c.context));
      for (const c of p.required_status_checks ?? []) if (!have.has(c.context)) o.required_status_checks.push(c);
      o.strict_required_status_checks_policy = !!(o.strict_required_status_checks_policy || p.strict_required_status_checks_policy);
    }
  }
  return out;
};
const results = [];
for (const b of branches) {
  const a = read(before, b), z = read(after, b);
  const res = { branch: b, gaps: [], unknown: [] };
  results.push(res);
  if (!a || !z) { res.unknown.push('the answer for the ' + (a ? 'after' : 'before') + ' state cannot be read'); continue; }
  const A = effective(a), Z = effective(z);
  for (const t of Object.keys(A)) {
    if (!(t in Z)) { res.gaps.push(t + ': missing after'); continue; }
    const x = A[t], y = Z[t];
    if (t === 'pull_request') {
      if ((y.required_approving_review_count ?? 0) < (x.required_approving_review_count ?? 0)) res.gaps.push('pull_request: fewer approvals');
      for (const k of ['dismiss_stale_reviews_on_push', 'require_code_owner_review', 'require_extra_approval_for_unattributed_changes', 'required_review_thread_resolution']) if (x[k] && !y[k]) res.gaps.push('pull_request: ' + k + ' dropped');
      if (!(y.allowed_merge_methods ?? []).every((m) => (x.allowed_merge_methods ?? []).includes(m))) res.gaps.push('pull_request: a merge method that was not allowed before');
    } else if (t === 'required_status_checks') {
      const have = new Set((y.required_status_checks ?? []).map((c) => c.context));
      for (const c of x.required_status_checks ?? []) {
        if (have.has(c.context)) continue;
        const e = equiv[c.context];
        if (e && have.has(e.new)) { if (e.demonstrated !== true) res.unknown.push('required check ' + c.context + ' is covered only by ' + e.new + ', whose equivalence is not demonstrated'); }
        else res.gaps.push('required check ' + c.context + ': no counterpart after');
      }
      if (x.strict_required_status_checks_policy && !y.strict_required_status_checks_policy) res.gaps.push('required checks: up to date with base dropped');
    } else if (t === 'code_scanning' || t === 'merge_queue') {
      if (JSON.stringify(x) !== JSON.stringify(y)) res.gaps.push(t + ': differs');
    }
  }
}
const hasFam = (f) => branches.some(f);
const families = [['main', (b) => b === 'main'], ['a collector (kaal/...)', (b) => b.startsWith('kaal/')]];
if (all === 'true') families.push(['a wiring branch (wire/...)', (b) => b.startsWith('wire/')], ['a hotfix branch (hotfix/...)', (b) => b.startsWith('hotfix/')]);
const missing = families.filter(([, f]) => !hasFam(f)).map(([n]) => n);
const failed = results.some((r) => r.gaps.length);
const unknown = results.some((r) => r.unknown.length) || missing.length > 0;
const outcome = failed ? 'FAIL' : unknown ? 'UNKNOWN' : 'PASS';
console.log(JSON.stringify({ outcome, branches: results, ...(missing.length ? { reason: 'not compared: ' + missing.join(', ') } : {}) }));
process.exit({ PASS: 0, FAIL: 1, UNKNOWN: 2 }[outcome]);
JS
