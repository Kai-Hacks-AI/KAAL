// change/verify Red Added (change/CTL14, change/F116 to F119): a pure judge of what a phase did to the planned-red list of a Change.
const PLAN = new Set(['PLAN', 'PLAN-amendment']);
const entriesOf = (list) => (list === null ? [] : list.entries);
export const judgeRedAdded = ({ kind, phase, before, after }) => {
  const b = new Set(entriesOf(before).map((e) => e.id));
  const grown = entriesOf(after).filter((e) => !b.has(e.id));
  const findings = PLAN.has(phase) ? [] : grown.map((e) => ({ kind: 'added-outside-plan', entry: e.id }));
  const text = findings.map((f) => `${kind} ${f.kind} ${f.entry}`).join('; ');
  return { verdict: findings.length ? 'FAIL' : 'PASS', applies: true, findings, message: findings.length ? `verify Red Added: fail, ${text}` : 'verify Red Added: pass' };
};
