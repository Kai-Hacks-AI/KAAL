// ART: Accept RED, Reduce RED, Terminate RED. Reduce is `judgeRedRatchet` (red-ratchet.mjs) and is not repeated here.
// Pure: it reads no file and knows no reason, scope or authorization context. The caller hands over plain ids and facts.
const STATES = ['RED', 'GREEN', 'UNKNOWN'];
const id = (x) => typeof x === 'string' && x !== '';
const ids = (x) => Array.isArray(x) && x.every(id) && new Set(x).size === x.length;
const unknown = (reason) => ({ verdict: 'UNKNOWN', blocked: true, reason });
// Accept: the accepted list grows only by authorization. `baseline` is the list now, `previous` the last accepted one (read from the
// base, never from the change under review), `authorized` the consumer's fact that this list may grow now. An id that is already in
// `previous` is carried and is never asked to be authorized again.
export function judgeAcceptStep({ baseline, previous, authorized } = {}) {
  if (!ids(baseline)) return unknown('baseline-malformed');
  if (previous === null || previous === undefined) return unknown('no-reference');
  if (!ids(previous)) return unknown('incompatible-reference');
  const added = baseline.filter((b) => !previous.includes(b)).sort();
  if (added.length === 0) return { verdict: 'PASS', blocked: false, added };
  if (authorized === true) return { verdict: 'PASS', blocked: false, added };
  if (authorized === false) return { verdict: 'FAIL', blocked: true, reason: 'unauthorized-growth', added };
  return unknown('authorization-unknown');
}
// Terminate: no red is outstanding in the scope the caller observed. A run that is not complete, or that observed nothing, is
// UNKNOWN: an empty scope is never taken for a verified empty one.
export function judgeTerminated({ complete, observed } = {}) {
  if (complete !== true) return unknown('run-incomplete');
  if (!Array.isArray(observed) || !observed.every((o) => o !== null && typeof o === 'object' && id(o.id) && STATES.includes(o.state))) return unknown('observed-malformed');
  if (new Set(observed.map((o) => o.id)).size !== observed.length) return unknown('observed-duplicate');
  if (observed.length === 0) return unknown('nothing-observed');
  if (observed.some((o) => o.state === 'UNKNOWN')) return unknown('case-did-not-run-to-its-assertion');
  const outstanding = observed.filter((o) => o.state === 'RED').map((o) => o.id).sort();
  return outstanding.length === 0 ? { verdict: 'PASS', blocked: false, outstanding } : { verdict: 'FAIL', blocked: true, reason: 'outstanding-red', outstanding };
}
