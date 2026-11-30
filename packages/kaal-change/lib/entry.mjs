// change/verify Entry (change/CTL13, change/F108 to F115): a pure judge of the entry condition of a PLAN.
// It consumes Testing's run record and the ratchet's accepted record as given. It observes nothing and runs nothing.
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const RUN = 'kaal-testing/run@1';
const ACCEPTED = 'kaal-controls/accepted-red@1';
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Entry: unknown, ${cause}` });
const text = (v) => typeof v === 'string' && v !== '';
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
// Facts that are missing, not valid or not complete are UNKNOWN naming the cause: a start that cannot be examined is not a pass.
const invalid = (f) => {
  if (!text(f.change)) return 'the change is not given';
  if (!text(f.start)) return 'the starting revision is not given';
  if (!Array.isArray(f.claims) || f.claims.some((c) => !object(c) || !text(c.id) || !text(c.source))) return 'the claims are not a list of claims with an id and a source';
  if (!Array.isArray(f.cases) || f.cases.some((c) => !object(c) || !text(c.id) || !text(c.claim))) return 'the cases are not a list of cases with an id and a claim';
  const a = f.accepted;
  if (!object(a) || a.schema !== ACCEPTED || !Array.isArray(a.entries) || a.entries.some((e) => !object(e) || !text(e.id) || !text(e.reference))) return `the accepted record is not ${ACCEPTED}`;
  const r = f.run;
  if (!object(r) || r.schema !== RUN) return `there is no Testing run record (${RUN}), so the start was not examined`;
  if (!text(r.examined)) return 'the run record names no examined revision';
  if (r.complete !== true) return 'the run did not complete';
  if (!Array.isArray(r.outcomes) || r.outcomes.some((o) => !object(o) || !text(o.case) || !text(o.outcome))) return 'the run record has no list of outcomes';
  for (const c of f.cases) if (!r.outcomes.some((o) => o.case === c.id)) return `the run has no outcome for ${c.id}`;
  return null;
};
const finding = (kind, claim = '') => ({ kind, claim });
const result = (findings) => {
  findings.sort((x, y) => (`${x.kind}:${x.claim}` < `${y.kind}:${y.claim}` ? -1 : `${x.kind}:${x.claim}` > `${y.kind}:${y.claim}` ? 1 : 0));
  const fail = findings.length > 0;
  const text_ = findings.map((f) => `${f.kind} ${f.claim}`.trim()).join('; ');
  return { verdict: fail ? 'FAIL' : 'PASS', applies: true, findings, message: fail ? `verify Entry: fail, ${text_}` : 'verify Entry: pass' };
};
export const judgeEntry = (facts = {}) => {
  const cause = invalid(facts);
  if (cause) return unknown(cause);
  const { claims, cases, run, accepted } = facts;
  const findings = [];
  if (claims.length === 0) findings.push(finding('no-claim'));
  for (const c of claims) if (!SOURCES.includes(c.source)) findings.push(finding('unknown-source', c.id));
  const mismatch = run.change !== facts.change || run.examined !== facts.start;
  if (mismatch) findings.push(finding('run-mismatch'));
  for (const c of claims) {
    const own = cases.filter((k) => k.claim === c.id);
    if (own.length === 0) findings.push(finding('claim-without-case', c.id));
    else if (!mismatch && !own.some((k) => run.outcomes.some((o) => o.case === k.id && o.outcome === 'red'))) findings.push(finding('case-not-red', c.id));
    if (c.debt === true && !accepted.entries.some((e) => e.id === c.id)) findings.push(finding('debt-not-accepted', c.id));
  }
  return result(findings);
};
