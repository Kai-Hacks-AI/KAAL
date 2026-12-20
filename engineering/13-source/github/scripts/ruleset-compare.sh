#!/usr/bin/env bash
# engineering/CHG68: compares the EFFECTIVE rules of branches before and after a ruleset change. Read-only: it reads files only and writes nothing, anywhere.
# Usage: ruleset-compare.sh <before-dir> <after-dir> --branch <name> [--branch <name>]... [--all-families] [--equivalence <file>] [--require-bypass-evidence]
# Each dir holds one file per branch (slashes become __, e.g. kaal__engineering__x.json) with the answer of GET /repos/{o}/{r}/rules/branches/<branch> (a list of rules, each with its ruleset_id).
# An overlap (one rule supplied by several rulesets) is read as ONE effective rule. A rule that is missing or weaker after is FAIL; stricter or extra is not a failure. A branch or answer that cannot be read is UNKNOWN,
# main without a collector (or the reverse) is UNKNOWN, with --all-families so is a missing wiring or hotfixing branch, and a required check satisfied only through an equivalence not demonstrated is UNKNOWN (never PASS).
# A required check is matched by context AND integration_id (the source of the check): a before check with an integration_id needs the same id after, else it is a gap.
# With --require-bypass-evidence each dir also holds rulesets/<ruleset_id>.json (the export of every ruleset that supplies a rule); a bypass actor after that was not there before is a gap, and an export that is missing is UNKNOWN.
# Prints {outcome, branches:[{branch, gaps, unknown}]}; exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR (SHARES).
set -uo pipefail
before=""; after=""; branches=(); all=false; eqf=""; bypass=false
pos=()
while [ $# -gt 0 ]; do case "$1" in --branch) branches+=("${2:-}"); shift 2 ;; --all-families) all=true; shift ;; --equivalence) eqf="${2:-}"; shift 2 ;; --require-bypass-evidence) bypass=true; shift ;; *) pos+=("$1"); shift ;; esac; done
before="${pos[0]:-}"; after="${pos[1]:-}"
[ -n "$before" ] && [ -n "$after" ] && [ "${#branches[@]}" -gt 0 ] || { echo '{"outcome":"ERROR","reason":"usage: ruleset-compare.sh <before-dir> <after-dir> --branch <name> ..."}'; exit 3; }
node --input-type=module - "$before" "$after" "$all" "$eqf" "$bypass" "${branches[@]}" <<'JS'
import fs from 'node:fs';
import path from 'node:path';
const [before, after, all, eqf, bypass, ...branches] = process.argv.slice(2);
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
      // An obligation is a context AND its source: two rulesets requiring the same context from different sources are two obligations, and none is dropped whatever the order.
      const key = (c) => c.context + '\u0000' + (c.integration_id ?? '');
      const have = new Set(o.required_status_checks.map(key));
      for (const c of p.required_status_checks ?? []) if (!have.has(key(c))) { o.required_status_checks.push(c); have.add(key(c)); }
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
  if (bypass === 'true') {
    const actors = (dir, rules) => {
      const out = new Set(); let ok = true;
      for (const id of new Set(rules.map((r) => r.ruleset_id))) {
        try { const e = JSON.parse(fs.readFileSync(path.join(dir, 'rulesets', id + '.json'), 'utf8')); if (!Array.isArray(e.bypass_actors)) throw new Error('x'); for (const x of e.bypass_actors) out.add(JSON.stringify(x)); } catch { ok = false; }
      }
      return ok ? out : null;
    };
    const ba = actors(before, a), za = actors(after, z);
    if (!ba || !za) res.unknown.push('the bypass actors of the ' + (ba ? 'after' : 'before') + ' rulesets cannot be read (no export of a supplying ruleset)');
    else for (const x of za) if (!ba.has(x)) res.gaps.push('bypass: an actor was added after: ' + x);
  }
  const A = effective(a), Z = effective(z);
  for (const t of Object.keys(A)) {
    if (!(t in Z)) { res.gaps.push(t + ': missing after'); continue; }
    const x = A[t], y = Z[t];
    if (t === 'pull_request') {
      if ((y.required_approving_review_count ?? 0) < (x.required_approving_review_count ?? 0)) res.gaps.push('pull_request: fewer approvals');
      for (const k of ['dismiss_stale_reviews_on_push', 'require_code_owner_review', 'require_extra_approval_for_unattributed_changes', 'required_review_thread_resolution']) if (x[k] && !y[k]) res.gaps.push('pull_request: ' + k + ' dropped');
      if (!(y.allowed_merge_methods ?? []).every((m) => (x.allowed_merge_methods ?? []).includes(m))) res.gaps.push('pull_request: a merge method that was not allowed before');
    } else if (t === 'required_status_checks') {
      const after_ = y.required_status_checks ?? [];
      // A check is the same only with the same context and the same source (integration_id): a before check with a source needs that source after.
      const found = (ctx, src) => after_.some((a) => a.context === ctx && (src == null || a.integration_id === src));
      for (const c of x.required_status_checks ?? []) {
        if (found(c.context, c.integration_id)) continue;
        if (after_.some((a) => a.context === c.context)) { res.gaps.push('required check ' + c.context + ': the source (integration_id) differs or is missing after'); continue; }
        const e = equiv[c.context];
        if (e && found(e.new, c.integration_id)) { if (e.demonstrated !== true) res.unknown.push('required check ' + c.context + ' is covered only by ' + e.new + ', whose equivalence is not demonstrated'); }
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
