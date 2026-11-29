// The tdd strategy: a RED Test Case is allowed by exactly one open record, and the judge says which reds are held, stale or nobody's.
// Pure: it reads and runs nothing. The caller hands it what a run observed and what the records allow.
const KINDS = ['planned', 'accepted', 'known', 'regression'];
const rank = { PASS: 0, REPORT: 1, FAIL: 2, UNKNOWN: 3 };
const worst = (vs) => vs.reduce((a, b) => (rank[b] > rank[a] ? b : a), 'PASS');
const str = (x) => typeof x === 'string' && x !== '';
const wellFormed = (a) => a && KINDS.includes(a.kind) && str(a.holder) && typeof a.open === 'boolean' && Array.isArray(a.entries) && a.entries.every((e) => e && str(e.id) && str(e.reference));
const none = (reason) => ({ verdict: 'UNKNOWN', plain: 'UNKNOWN', reason, held: [], findings: [] });

// observed: [{ id, state: 'RED' | 'GREEN' | 'UNKNOWN' }] (RED means failed by its assertion). allowed: [{ kind, holder, open, entries: [{ id, reference }] }].
export function judgeAllowedRed({ complete, observed, allowed } = {}) {
  if (complete !== true) return none('run-incomplete');
  if (!Array.isArray(observed) || !observed.every((o) => o && str(o.id) && ['RED', 'GREEN', 'UNKNOWN'].includes(o.state))) return none('observed-malformed');
  if (!Array.isArray(allowed) || !allowed.every(wellFormed)) return none('allowed-unreadable');
  if (new Set(observed.map((o) => o.id)).size !== observed.length) return none('observed-duplicate');
  const by = new Map(observed.map((o) => [o.id, o.state]));
  const owners = new Map();
  const findings = [];
  for (const a of allowed) for (const e of a.entries) {
    if (e.reference !== a.holder) findings.push({ kind: 'reference', id: e.id, holder: a.holder });
    owners.set(e.id, [...(owners.get(e.id) ?? []), a]);
  }
  const held = [];
  let unknown = false;
  for (const [id, list] of [...owners].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
    if (list.length > 1) findings.push({ kind: 'overlap', id, holders: list.map((a) => a.holder).sort() });
    const state = by.get(id);
    if (state === 'UNKNOWN') unknown = true;
    if (list.some((a) => !a.open)) findings.push({ kind: 'closed', id, holder: list.find((a) => !a.open).holder });
    else if (state === undefined) findings.push({ kind: 'absent', id });
    else if (state === 'GREEN') findings.push({ kind: 'stale', id });
    else if (state === 'UNKNOWN') continue;
    else if (list.length === 1) held.push({ id, source: list[0].kind, holder: list[0].holder });
  }
  for (const o of observed) if (!owners.has(o.id)) { if (o.state === 'RED') findings.push({ kind: 'unallowed', id: o.id }); else if (o.state === 'UNKNOWN') unknown = true; }
  findings.sort((x, y) => (x.kind + x.id < y.kind + y.id ? -1 : 1));
  const verdict = unknown ? 'UNKNOWN' : findings.length ? 'FAIL' : 'PASS';
  const plain = observed.some((o) => o.state === 'RED') ? 'RED' : unknown ? 'UNKNOWN' : 'GREEN';
  return { verdict, plain, held, findings, ...(unknown ? { reason: 'case-did-not-run-to-its-assertion' } : {}) };
}

// A weakened Case: base and head fingerprints, { id: { file, assertions, count } }. A removed Case is always a FAIL (a record accepts a regression, it never deletes the evidence); fewer assertions are a FAIL unless an open regression record names a Case that stays; a changed assertion list is reported, never passed; a changed file alone is a refactor.
export function judgeWeakened({ complete, base, head, allowed } = {}) {
  if (complete !== true) return { verdict: 'UNKNOWN', reason: 'run-incomplete', findings: [] };
  const map = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  if (!map(base) || !map(head)) return { verdict: 'UNKNOWN', reason: 'fingerprints-unreadable', findings: [] };
  if (!Array.isArray(allowed) || !allowed.every(wellFormed)) return { verdict: 'UNKNOWN', reason: 'allowed-unreadable', findings: [] };
  // A Case is named only when exactly one record of any kind owns it, and that record is an open regression record that holds its entry.
  const owners = new Map();
  for (const a of allowed) for (const e of a.entries) owners.set(e.id, [...(owners.get(e.id) ?? []), a]);
  const named = new Map();
  for (const [id, list] of owners) if (list.length === 1 && list[0].kind === 'regression' && list[0].open && list[0].entries.find((e) => e.id === id).reference === list[0].holder) named.set(id, list[0].holder);
  const findings = [];
  for (const [id, list] of [...owners].sort((x, y) => (x[0] < y[0] ? -1 : 1))) if (list.length > 1) findings.push({ kind: 'overlap', id, holders: list.map((a) => a.holder).sort() });
  let unknown = false;
  for (const id of Object.keys(base).sort()) {
    const b = base[id];
    const h = head[id];
    const ok = (f) => f && str(f.file) && str(f.assertions) && Number.isInteger(f.count) && f.count >= 0;
    if (!ok(b) || (id in head && !ok(h))) { unknown = true; continue; }
    if (h === undefined) { findings.push({ kind: 'removed', id }); continue; }
    if (h.count < b.count) { if (!named.has(id)) findings.push({ kind: 'fewer', id, was: b.count, now: h.count }); continue; }
    if (h.assertions !== b.assertions) findings.push({ kind: 'changed', id });
    else if (h.file !== b.file) findings.push({ kind: 'refactor', id });
  }
  const bad = findings.filter((f) => f.kind === 'removed' || f.kind === 'fewer' || f.kind === 'overlap');
  const report = findings.filter((f) => f.kind === 'changed' || f.kind === 'refactor');
  const verdict = unknown ? 'UNKNOWN' : bad.length ? 'FAIL' : report.length ? 'REPORT' : 'PASS';
  return { verdict, findings };
}
