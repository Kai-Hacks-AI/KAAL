// Trusted steps: a recorded step is trusted when its actor is declared for its strategy and action. Pure: it reads no history and holds no credential.
const str = (x) => typeof x === 'string' && x !== '';
const unknown = (reason) => ({ verdict: 'UNKNOWN', findings: [], reason });
const unique = (xs) => new Set(xs).size === xs.length;

export function judgeTrustedSteps({ complete, steps, trust } = {}) {
  if (complete !== true) return unknown('run-incomplete');
  const shaped = (x, f) => x !== null && typeof x === 'object' && f.every((k) => str(x[k]));
  if (!Array.isArray(steps) || !steps.every((s) => shaped(s, ['id', 'strategy', 'action', 'actor']))) return unknown('steps-unreadable');
  if (!unique(steps.map((s) => s.id))) return unknown('step-id-repeated');
  if (!Array.isArray(trust) || !trust.every((t) => shaped(t, ['strategy', 'action', 'actor']))) return unknown('trust-unreadable');
  if (!unique(trust.map((t) => JSON.stringify([t.strategy, t.action, t.actor])))) return unknown('trust-repeated');
  const findings = [];
  for (const s of [...steps].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    if (trust.some((t) => t.strategy === s.strategy && t.action === s.action && t.actor === s.actor)) continue;
    const named = trust.some((t) => t.strategy === s.strategy && t.action === s.action);
    findings.push(named ? { kind: 'untrusted-actor', id: s.id, actor: s.actor } : { kind: 'undeclared-step', id: s.id, strategy: s.strategy, action: s.action });
  }
  return { verdict: findings.length ? 'FAIL' : 'PASS', findings };
}
