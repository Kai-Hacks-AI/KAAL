// The merge route: a change reaches its target by auto-merge (it waits for every required check and review) or directly (it does not wait).
// Auto is the default for every kind of change. A direct merge is allowed only for the kinds the setup names in policy.direct.
// Pure: it reads and merges nothing. The caller hands it what it read, and acts on the answer.
const str = (x) => typeof x === 'string' && x !== '';
const unknown = (reason) => ({ verdict: 'UNKNOWN', allowed: [], findings: [], reason });

export function judgeMergeRoute({ complete, kind, route, policy } = {}) {
  if (complete !== true) return unknown('run-incomplete');
  if (!str(kind)) return unknown('kind-unreadable');
  if (route !== undefined && route !== 'auto' && route !== 'direct') return unknown('route-unreadable');
  const d = policy !== null && typeof policy === 'object' && !Array.isArray(policy) ? policy.direct : undefined;
  if (!Array.isArray(d) || !d.every(str) || new Set(d).size !== d.length) return unknown('policy-unreadable');
  const may = d.includes(kind);
  const allowed = may ? ['auto', 'direct'] : ['auto'];
  if (route === 'direct' && !may) return { verdict: 'FAIL', allowed, findings: [{ kind: 'direct-merge-not-allowed', change: kind }] };
  return { verdict: 'PASS', allowed, findings: [] };
}
