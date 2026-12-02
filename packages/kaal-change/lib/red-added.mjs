// change/verify Red Added (change/CTL14, change/F116 to F119): a pure judge of what a phase did to the planned-red list of a Change.
// It judges when an allowed RED may be added. Removal and no change are not judged here; the generic ratchet and C272 judge them.
const KIND = 'planned';
const SCHEMA = 'kaal-change/planned-red@1';
const PLAN = new Set(['PLAN', 'PLAN-amendment']);
const PHASES = new Set([...PLAN, 'DO', 'ACT', 'HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']);
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Red Added: unknown, ${cause}` });
const entriesOf = (list) => (list === null ? [] : list.entries);
// null is a file that does not exist; anything else must be the schema, with an id and a reference on every entry and no id twice.
const check = (list, name) => {
  if (list === null) return null;
  if (typeof list !== 'object' || list === undefined) return `${name} is not a list`;
  if (list.schema !== SCHEMA) return `${name} is not ${SCHEMA}`;
  if (!Array.isArray(list.entries)) return `${name} has no entries list`;
  const seen = new Set();
  for (const e of list.entries) {
    if (e === null || typeof e !== 'object' || typeof e.id !== 'string' || e.id === '' || typeof e.reference !== 'string' || e.reference === '') return `${name} holds an entry without an id and a reference`;
    if (seen.has(e.id)) return `${name} names ${e.id} twice`;
    seen.add(e.id);
  }
  return null;
};
export const judgeRedAdded = ({ kind, phase, before, after } = {}) => {
  if (kind !== KIND) return unknown(`the kind ${String(kind)} is not ${KIND}, which is the only kind Change owns`);
  if (!PHASES.has(phase)) return unknown(`the phase ${String(phase)} is not given or not known`);
  const bad = check(before, 'before') ?? check(after, 'after');
  if (bad) return unknown(bad);
  // Growth is a new entry, or an entry whose reference changed.
  const b = new Map(entriesOf(before).map((e) => [e.id, e.reference]));
  const grown = entriesOf(after).filter((e) => b.get(e.id) !== e.reference);
  const findings = PLAN.has(phase) ? [] : grown.map((e) => ({ kind: 'added-outside-plan', entry: e.id }));
  findings.sort((x, y) => (x.entry < y.entry ? -1 : x.entry > y.entry ? 1 : 0));
  const text = findings.map((f) => `${kind} ${f.kind} ${f.entry}`).join('; ');
  return { verdict: findings.length ? 'FAIL' : 'PASS', applies: true, findings, message: findings.length ? `verify Red Added: fail, ${text}` : 'verify Red Added: pass' };
};
