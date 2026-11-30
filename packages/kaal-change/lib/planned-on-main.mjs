// change/verify Planned Not On Main (change/CTL15, change/F120): a pure judge of the planned-red list of a Change against its target.
// A planned RED lives in a collector only; on the default branch the list has no entries. The format is the shared one of every <kind>-red.json.
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Planned Not On Main: unknown, ${cause}` });
export const judgePlannedOnMain = ({ target, list } = {}) => {
  const entries = list === null || list === undefined ? [] : list.entries;
  const findings = target === 'default' ? entries.map((e) => ({ kind: 'planned-on-main', entry: e.id })) : [];
  findings.sort((x, y) => (x.entry < y.entry ? -1 : x.entry > y.entry ? 1 : 0));
  const text = findings.map((f) => `${f.kind} ${f.entry}`).join('; ');
  return { verdict: findings.length ? 'FAIL' : 'PASS', applies: true, findings, message: findings.length ? `verify Planned Not On Main: fail, ${text}` : 'verify Planned Not On Main: pass' };
};
