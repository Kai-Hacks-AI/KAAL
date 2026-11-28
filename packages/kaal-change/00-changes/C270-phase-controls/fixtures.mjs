// Shared facts for the Cases of change/C270: commits as the judges are given them (change/F80).
export const verdicts = (o) => Object.fromEntries(Object.entries(o).map(([id, verdict]) => [id, { verdict, digest: 'd:' + id }]));
export const file = (path, status, role, origin = 'own') => ({ path, status, role, origin });
export const commit = ({ id = 'c1', parents = ['p0'], changed = [], before = {}, after } = {}) => ({ id, parents, changed, before: { cases: before }, after: { cases: after ?? before } });
// A commit that adds the Cases `ids` as RED next to what is already there.
export const adding = (ids, { also = [], before = { T1: 'GREEN' }, id = 'c1' } = {}) => commit({
  id,
  before: verdicts(before),
  after: verdicts({ ...before, ...Object.fromEntries(ids.map((i) => [i, 'RED'])) }),
  changed: [...ids.map((i) => file('pkg/00-changes/C9/' + i + '.red.mjs', 'A', 'case')), ...also],
});
// An implementation commit that moves the Cases of `now` from what `before` says.
export const implementing = (before, now, { id = 'c1', changed = [file('pkg/lib/x.mjs', 'M', 'implementation')] } = {}) => commit({ id, before: verdicts(before), after: verdicts(now), changed });
export const record = (cases = { T1: 'GREEN' }, { id = 'c1', after = cases } = {}) => commit({ id, before: verdicts(cases), after: verdicts(after), changed: [file('pkg/00-changes/C9/C9.md', 'M', 'record')] });
