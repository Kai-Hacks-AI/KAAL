const names = (x) => Array.isArray(x) && x.every((f) => typeof f === 'string' && f) && new Set(x).size === x.length;
export function chooseReference({ base } = {}) {
  const d = base && typeof base === 'object' ? base.declared : undefined;
  if (d === null) return { verdict: 'PASS', step: 'adopt' };
  if (names(d)) return { verdict: 'PASS', step: 'compare', previous: [...d] };
  return { verdict: 'UNKNOWN', reason: 'unreadable-base' };
}
const key = (n) => n.toLowerCase().replace(/[-_ ]/g, '');
export function judgeCensus({ declared, scans } = {}) {
  const unknown = (cause) => ({ verdict: 'UNKNOWN', missing: [], stale: [], review: [], unknown: [{ source: null, cause }] });
  if (!names(declared) || !Array.isArray(scans) || scans.length === 0) return unknown('malformed');
  const bySource = new Map(), un = [];
  for (const s of scans) {
    if (!s || typeof s.source !== 'string' || !s.source || !Array.isArray(s.skipped) || !s.skipped.every((p) => typeof p === 'string')) return unknown('malformed');
    if (s.items === null) { un.push({ source: s.source, cause: 'unreadable' }); continue; }
    if (!names(s.items)) return unknown('malformed');
    if (s.skipped.length) un.push({ source: s.source, cause: 'skipped', paths: [...new Set(s.skipped)].sort() });
    bySource.set(s.source, new Set([...(bySource.get(s.source) ?? []), ...s.items]));
  }
  const holders = new Map();
  for (const [src, items] of bySource) for (const i of items) holders.set(i, [...(holders.get(i) ?? []), src]);
  const missing = [...holders].filter(([i]) => !declared.includes(i)).map(([item, sources]) => ({ item, sources: sources.sort() })).sort((a, b) => a.item.localeCompare(b.item));
  const stale = declared.filter((d) => !holders.has(d)).sort();
  const groups = new Map();
  for (const n of new Set([...declared, ...holders.keys()])) groups.set(key(n), [...(groups.get(key(n)) ?? []), n]);
  const review = [...groups.values()].filter((g) => g.length > 1).map((g) => ({ names: g.sort(), sources: [...new Set(g.flatMap((n) => holders.get(n) ?? []))].sort() })).sort((a, b) => a.names[0].localeCompare(b.names[0]));
  const unk = un.sort((a, b) => a.source.localeCompare(b.source));
  const verdict = unk.length ? 'UNKNOWN' : missing.length || stale.length ? 'FAIL' : 'PASS';
  return { verdict, missing, stale, unknown: unk, review };
}
