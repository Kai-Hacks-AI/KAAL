// change/verify Planned Red (change/CTL12, change/F99 to F107): a pure judge of what a phase did to the planned-red list of a Change.
// It judges the lifecycle of the list. Whether a listed Case is RED in a plain run is the lane's judgment, not this one's.
const SCHEMA = 'kaal-change/planned-red@1';
const PLANNED = new Set(['PLAN', 'PLAN-amendment']);
const UNCHANGED = new Set(['HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']);
const PHASES = new Set([...PLANNED, 'DO', 'ACT', ...UNCHANGED]);
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Planned Red: unknown, ${cause}` });
const finding = (kind, entry) => ({ kind, entry });
const entriesOf = (list) => (list === null || list === undefined ? [] : list.entries);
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
const diff = (before, after) => {
  const b = new Map(entriesOf(before).map((e) => [e.id, e.reference]));
  const a = new Map(entriesOf(after).map((e) => [e.id, e.reference]));
  const out = { added: [], removed: [], changed: [] };
  for (const [id, ref] of a) {
    if (!b.has(id)) out.added.push(id);
    else if (b.get(id) !== ref) out.changed.push(id);
  }
  for (const id of b.keys()) if (!a.has(id)) out.removed.push(id);
  return out;
};
// The file is a fact too: absent and empty are not the same, so a phase that leaves the list as it is may not create or delete the file.
const presence = (before, after) => ((before === null) === (after === null) ? [] : [finding('register-changed', before === null ? 'created' : 'deleted')]);
const size = (d) => d.added.length + d.removed.length + d.changed.length;
const result = (findings) => {
  findings.sort((x, y) => (`${x.kind}:${x.entry}` < `${y.kind}:${y.entry}` ? -1 : `${x.kind}:${x.entry}` > `${y.kind}:${y.entry}` ? 1 : 0));
  const fail = findings.length > 0;
  const text = findings.map((f) => `${f.kind} ${f.entry}`).join('; ');
  return { verdict: fail ? 'FAIL' : 'PASS', applies: true, findings, message: fail ? `verify Planned Red: fail, ${text}` : 'verify Planned Red: pass' };
};
const rules = (phase, before, after, abandoned) => {
  const d = diff(before, after);
  const f = [];
  if (PLANNED.has(phase)) {
    for (const id of d.removed) f.push(finding('removed-entry', id));
    for (const id of d.changed) f.push(finding('changed-entry', id));
  }
  if (phase === 'DO') {
    if (abandoned) for (const e of entriesOf(after)) f.push(finding('not-emptied', e.id));
    else {
      for (const id of d.added) f.push(finding('added-entry', id));
      for (const id of d.changed) f.push(finding('changed-entry', id));
    }
  }
  if (phase === 'ACT') {
    if (size(d) > 0) for (const id of [...d.added, ...d.removed, ...d.changed]) f.push(finding('register-changed', id));
    else f.push(...presence(before, after));
    if (f.length === 0) for (const e of entriesOf(after)) f.push(finding('open-entry', e.id));
  }
  if (UNCHANGED.has(phase)) {
    for (const id of [...d.added, ...d.removed, ...d.changed]) f.push(finding('register-changed', id));
    if (f.length === 0) f.push(...presence(before, after));
  }
  return f;
};
export const judgePlannedRed = ({ phase, before, after, abandoned = false } = {}) => {
  if (!PHASES.has(phase)) return unknown(`the phase ${String(phase)} is not given or not known`);
  for (const [name, list] of [['before', before], ['after', after]]) {
    const cause = check(list, name);
    if (cause) return unknown(cause);
  }
  return result(rules(phase, before, after, abandoned));
};
// One commit changes one entry. A commit that changes none (a refactor, a Case never listed) is legitimate.
export const judgeSteps = ({ phase, before, steps, abandoned = false } = {}) => {
  if (!PHASES.has(phase)) return unknown(`the phase ${String(phase)} is not given or not known`);
  const cause = check(before, 'before');
  if (cause) return unknown(cause);
  if (!Array.isArray(steps)) return unknown('the steps are not a list');
  const findings = [];
  let previous = before;
  for (const [i, step] of steps.entries()) {
    const r = judgePlannedRed({ phase, before: previous, after: step, abandoned });
    if (r.verdict === 'UNKNOWN') return r;
    findings.push(...r.findings);
    const emptied = abandoned && phase === 'DO' && entriesOf(step).length === 0;
    if (size(diff(previous, step)) > 1 && !emptied) findings.push(finding('many-in-one-commit', String(i)));
    previous = step;
  }
  return result(findings);
};
