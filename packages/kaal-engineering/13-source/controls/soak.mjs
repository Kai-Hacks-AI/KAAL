import { provenRuns } from '../../../kaal-controls/skills/kaal-controls/scripts/adapter.mjs';
const unknown = () => ({ verdict: 'UNKNOWN', reason: 'could-not-judge' });
const text = (x) => typeof x === 'string' && x !== '';
const REFUSAL = ['REPORT', 'FAIL'];
const whole = (n) => Number.isInteger(n) && n > 0;
export function soakCount({ id, runs, required } = {}) {
  if (!text(id) || !Array.isArray(runs) || !required || !whole(required.A) || !whole(required.P)) return unknown();
  if (!runs.every((r) => r && text(r.run) && text(r.sha) && text(r.verdict))) return unknown();
  const records = runs.map((r) => ({ control: id, run: r.run, sha: r.sha, x: 'real', verdict: r.verdict, by: 'adapter' }));
  const established = runs.map((r) => ({ control: id, run: r.run, sha: r.sha }));
  const proven = new Set();
  for (const sha of new Set(runs.map((r) => r.sha))) for (const p of provenRuns({ id, records, revision: sha, established })) proven.add(`${p.sha}:${p.run}`);
  const A = new Set(), P = new Set(), disagreements = [], unproven = [], uncounted = [];
  for (const r of runs) {
    if (!proven.has(`${r.sha}:${r.run}`)) { unproven.push(r.run); continue; }
    if (r.verdict === 'PASS' && r.reference === 'success') A.add(r.sha);
    else if (REFUSAL.includes(r.verdict) && r.reference === 'failure') P.add(r.sha);
    else if ((r.verdict === 'PASS' && r.reference === 'failure') || (REFUSAL.includes(r.verdict) && r.reference === 'success')) disagreements.push(r.run);
    else uncounted.push(r.run);
  }
  const sort = (x) => [...new Set(x)].sort();
  return { id, counts: { A: A.size, P: P.size }, disagreements: sort(disagreements), unproven: sort(unproven), uncounted: sort(uncounted), ready: A.size >= required.A && P.size >= required.P };
}
