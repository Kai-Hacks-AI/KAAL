// change/verify Planned Not On Main (change/CTL15, change/F120): a pure judge of the planned-red list of a Change against its target.
// A planned RED lives in a collector only; on the default branch the list has no entries. The format is the shared one of every <kind>-red.json.
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Planned Not On Main: unknown, ${cause}` });
// null is a file that does not exist; the value of schema is its owner's to judge, only its shape is checked here.
const check = (list) => {
  if (list === undefined) return 'the list is not given';
  if (list === null) return null;
  if (typeof list !== 'object' || typeof list.schema !== 'string' || list.schema === '') return 'the list has no schema string';
  if (!Array.isArray(list.entries)) return 'the list has no entries list';
  const seen = new Set();
  for (const e of list.entries) {
    if (e === null || typeof e !== 'object' || typeof e.id !== 'string' || e.id === '' || typeof e.reference !== 'string' || e.reference === '') return 'the list holds an entry without an id and a reference';
    if (seen.has(e.id)) return `the list names ${e.id} twice`;
    seen.add(e.id);
  }
  return null;
};
export const judgePlannedOnMain = ({ target, list } = {}) => {
  if (target !== 'default' && target !== 'collector') return unknown(`the target ${String(target)} is not given or not known`);
  const bad = check(list);
  if (bad) return unknown(bad);
  const entries = list === null || list === undefined ? [] : list.entries;
  const findings = target === 'default' ? entries.map((e) => ({ kind: 'planned-on-main', entry: e.id })) : [];
  findings.sort((x, y) => (x.entry < y.entry ? -1 : x.entry > y.entry ? 1 : 0));
  const text = findings.map((f) => `${f.kind} ${f.entry}`).join('; ');
  return { verdict: findings.length ? 'FAIL' : 'PASS', applies: true, findings, message: findings.length ? `verify Planned Not On Main: fail, ${text}` : 'verify Planned Not On Main: pass' };
};
