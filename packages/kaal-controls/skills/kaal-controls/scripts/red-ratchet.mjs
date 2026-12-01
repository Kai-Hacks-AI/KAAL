// A red Case as a finding: the Cases that are red are the findings of the ratchet, and the ratchet judges them.
// Pure: it reads no file and knows nothing of why a Case is listed. The caller observes the run and hands over plain ids.
import { judgeRun } from './ratchet.mjs';
const STATES = ['RED', 'GREEN', 'UNKNOWN'];
const id = (x) => typeof x === 'string' && x !== '';
const unknown = (reason) => ({ mode: 'ratchet', verdict: 'UNKNOWN', blocked: true, reason });
export function judgeRedRatchet({ complete, observed, baseline, previous } = {}) {
  if (complete !== true) return unknown('run-incomplete');
  if (!Array.isArray(observed) || !observed.every((o) => o !== null && typeof o === 'object' && id(o.id) && STATES.includes(o.state))) return unknown('observed-malformed');
  if (new Set(observed.map((o) => o.id)).size !== observed.length) return unknown('observed-duplicate');
  if (!Array.isArray(baseline) || !baseline.every(id)) return unknown('incompatible-reference');
  const seen = new Set(observed.map((o) => o.id));
  if (baseline.some((b) => !seen.has(b))) return unknown('listed-case-absent');
  if (observed.some((o) => o.state === 'UNKNOWN')) return unknown('case-did-not-run-to-its-assertion');
  return judgeRun({ findings: observed.filter((o) => o.state === 'RED').map((o) => o.id).sort(), baseline, previous });
}
