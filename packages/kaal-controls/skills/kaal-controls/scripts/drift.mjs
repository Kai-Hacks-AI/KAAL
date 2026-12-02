import { judgeCensus } from './census.mjs';
const MODES = ['pinned', 'audit', 'correcting'];
const unknown = (reason) => ({ verdict: 'UNKNOWN', state: 'unknown', reason, differences: [], outdatedBy: [], correction: null });
const obj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const plain = (x) => x !== undefined && (x === null || ['string', 'number', 'boolean'].includes(typeof x) || (Array.isArray(x) ? x.every(plain) : typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype && Object.values(x).every(plain)));
const readable = (x) => x !== null && plain(x);
// The differences from a to b, by path: add (b has it), remove (b lacks it), change.
export function differences(a, b, path = '') {
  if (obj(a) && obj(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().flatMap((k) => (!(k in a) ? [{ path: `${path}/${k}`, op: 'add', now: b[k] }] : !(k in b) ? [{ path: `${path}/${k}`, op: 'remove', was: a[k] }] : differences(a[k], b[k], `${path}/${k}`)));
  if (Array.isArray(a) && Array.isArray(b)) return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (i >= a.length ? [{ path: `${path}/${i}`, op: 'add', now: b[i] }] : i >= b.length ? [{ path: `${path}/${i}`, op: 'remove', was: a[i] }] : differences(a[i], b[i], `${path}/${i}`))).flat();
  return JSON.stringify(a) === JSON.stringify(b) ? [] : [{ path: path || '/', op: 'change', was: a, now: b }];
}
const block = (verdict, mode) => mode === 'pinned' && (verdict === 'FAIL' || verdict === 'UNKNOWN');
// What puts the live state back to the pinned declaration: the inverse of each difference from the pin to the live state.
const steps = (drift) => drift.map((d) => (d.op === 'add' ? { op: 'remove', path: d.path } : { op: 'set', path: d.path, value: d.was }));
export function judgeDrift({ live, pinned, main, pin, mode } = {}) {
  const done = (r) => ({ ...r, mode, blocked: block(r.verdict, mode) });
  if (!MODES.includes(mode)) return { ...unknown('unknown-mode'), mode, blocked: false };
  if (typeof pin !== 'string' || pin === '') return done(unknown('no-pin'));
  if (!readable(live)) return done(unknown('live-unreadable'));
  if (!readable(pinned)) return done(unknown('pin-unreadable'));
  const drift = differences(pinned, live);
  if (drift.length) {
    // A correction is planned only towards a pin that is still the declaration: with main unreadable or moved on, nobody has said the pin is what is wanted.
    const current = readable(main) && differences(pinned, main).length === 0;
    return done({ verdict: mode === 'pinned' ? 'FAIL' : 'REPORT', state: 'drift', reason: 'live-differs-from-pin', differences: drift, outdatedBy: [], correction: current ? { steps: steps(drift) } : { refused: readable(main) ? 'pin-outdated' : 'main-unreadable' }, correct: mode === 'correcting' && current });
  }
  if (!readable(main)) return done(unknown('main-unreadable'));
  const old = differences(pinned, main);
  if (old.length) return done({ verdict: 'REPORT', state: 'outdated', reason: 'pin-older-than-main', differences: [], outdatedBy: old, correction: null });
  return done({ verdict: 'PASS', state: 'pinned', differences: [], outdatedBy: [], correction: null });
}
// The live state read again after a correction: it passes only when it now equals the declaration at the pin.
export function judgeCorrected({ after, pinned } = {}) {
  if (!readable(after)) return { verdict: 'UNKNOWN', state: 'unknown', reason: 'after-unreadable', differences: [] };
  if (!readable(pinned)) return { verdict: 'UNKNOWN', state: 'unknown', reason: 'pin-unreadable', differences: [] };
  const d = differences(pinned, after);
  return d.length ? { verdict: 'FAIL', state: 'still-drifting', reason: 'live-differs-from-pin', differences: d } : { verdict: 'PASS', state: 'corrected', differences: [] };
}
const rank = { PASS: 0, REPORT: 1, FAIL: 2, UNKNOWN: 3 };
export function judgeDriftSet({ declared, scans, items, mode } = {}) {
  const none = (reason) => ({ verdict: 'UNKNOWN', mode, blocked: mode === 'pinned', reason, census: null, items: [] });
  if (!MODES.includes(mode)) return { ...none('unknown-mode'), blocked: false };
  if (!Array.isArray(items) || !items.every((i) => i && typeof i.id === 'string' && i.id)) return none('malformed');
  const census = judgeCensus({ declared, scans });
  if (census.verdict === 'UNKNOWN') return { verdict: 'UNKNOWN', mode, blocked: mode === 'pinned', reason: 'census-unknown', census, items: [] };
  const byId = new Map(items.map((i) => [i.id, i]));
  const judged = declared.slice().sort().map((id) => (byId.has(id) ? { id, ...judgeDrift({ ...byId.get(id), mode }) } : { id, ...judgeDrift({ mode, pin: '' }), reason: 'no-item' }));
  const cv = census.verdict === 'FAIL' ? (mode === 'pinned' ? 'FAIL' : 'REPORT') : 'PASS';
  const verdict = [cv, ...judged.map((j) => j.verdict)].reduce((a, b) => (rank[b] > rank[a] ? b : a), 'PASS');
  return { verdict, mode, blocked: block(verdict, mode), census, items: judged };
}
