// engineering/F259, F260: the `previous` baseline of a pull request, by its kind. Pure data in, data out.
// An entry is an id and a reference. A pair not on the base and not carried from an eligible source is newly accepted,
// and outside a PLAN that phase must not add it: it blocks with `red-grew-outside-plan`.
const key = (e) => JSON.stringify([e.id, e.reference]);
const ids = (xs) => (Array.isArray(xs) && xs.every((x) => typeof x === 'string') ? xs : null);
// An entry is readable only with a string id and a string reference (F259 clause 5).
const entries = (xs) => (Array.isArray(xs) && xs.every((e) => e && typeof e.id === 'string' && typeof e.reference === 'string') ? xs : null);
const unknown = (reason) => ({ unknown: reason });
const sorted = (set) => [...set].sort();
const KINDS = ['ordinary', 'do', 'act', 'plan', 'sync', 'promotion'];

export function previousBaseline(input = {}) {
  const { kind, phasePasses } = input;
  if (!KINDS.includes(kind)) return unknown('unestablished-kind');
  const base = ids(input.base);
  if (!base) return unknown('base-unreadable');
  const previous = new Set(base);
  const baseE = entries(input.baseEntries), headE = entries(input.headEntries);
  if (kind === 'plan' && typeof phasePasses !== 'boolean') return unknown('phase-unknown');
  // Growth cannot be checked without both sides' entries: for every kind that is UNKNOWN, never a bypass.
  if (baseE === null || headE === null) return unknown('entries-unreadable');
  const added = headE.filter((e) => !new Set(baseE.map(key)).has(key(e)));
  const done = (extra = {}) => ({ previous: sorted(previous), ...extra });
  const eligible = new Set(baseE.map(key));

  if (kind === 'plan') {
    if (!phasePasses) return done(added.length ? { blocked: 'red-grew-outside-plan', grew: added.map((e) => e.id) } : {});
    for (const e of added) previous.add(e.id);
    return done();
  }
  if (kind === 'sync') {
    const source = ids(input.source);
    if (!source) return unknown('source-unreadable');
    const sourceE = entries(input.sourceEntries);
    if (!sourceE) return unknown('source-entries-unreadable');
    for (const id of source) previous.add(id);
    for (const e of sourceE) eligible.add(key(e));
  } else if (kind === 'promotion') {
    const kinds = input.sourceKinds;
    const take = ['accepted', 'known', 'regression'].map((k) => ids(kinds?.[k]));
    if (!kinds || take.some((x) => x === null)) return unknown('source-kinds-unreadable');
    const kindE = ['accepted', 'known', 'regression'].map((k) => entries(input.sourceEntryKinds?.[k]));
    if (kindE.some((x) => x === null)) return unknown('source-entries-unreadable');
    for (const list of take) for (const id of list) previous.add(id);
    for (const list of kindE) for (const e of list) eligible.add(key(e));
  }
  const grew = headE.filter((e) => !eligible.has(key(e)));
  return done(grew.length ? { blocked: 'red-grew-outside-plan', grew: grew.map((e) => e.id) } : {});
}

/** A promotion whose head lists any planned id is blocked; an unreadable planned list blocks too. */
export function guardPromotion({ planned } = {}) {
  if (!Array.isArray(planned)) return { blocked: true, reason: 'planned-unreadable' };
  return planned.length > 0 ? { blocked: true, reason: 'planned-red-on-promotion' } : { blocked: false };
}
