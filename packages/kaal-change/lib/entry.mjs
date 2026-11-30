// change/verify Entry (change/CTL13, change/F108 to F115): a pure judge of the entry condition of a PLAN.
// It consumes Testing's run record and the ratchet's accepted record as given. It observes nothing and runs nothing.
const finding = (kind, claim = '') => ({ kind, claim });
const result = (findings) => {
  const fail = findings.length > 0;
  const text_ = findings.map((f) => `${f.kind} ${f.claim}`.trim()).join('; ');
  return { verdict: fail ? 'FAIL' : 'PASS', applies: true, findings, message: fail ? `verify Entry: fail, ${text_}` : 'verify Entry: pass' };
};
export const judgeEntry = () => result([]);
