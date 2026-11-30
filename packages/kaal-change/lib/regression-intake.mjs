// change/verify Regression Intake (change/CTL16, change/F121 to F128): a pure judge of the intake of a regression into its element.
// The acceptance written in the PLAN is a claim; only the verified fact supplied from outside makes it effective (F123, F128).
const PLAN = new Set(['PLAN', 'PLAN-amendment']);
const PHASES = new Set(['PLAN', 'PLAN-amendment', 'DO', 'ACT', 'HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']);
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Regression Intake: unknown, ${cause}` });
const str = (v) => typeof v === 'string' && v !== '';
export const judgeRegressionIntake = (facts = {}) => {
  const { phase, found, revisions, starting, head, destination, acceptance, verified } = facts;
  if (destination !== null && destination !== undefined && destination.kind !== 'control' && destination.kind !== 'defect') return unknown('the destination kind is not control or defect');
  const findings = [];
  const add = (kind) => findings.push({ kind, entry: found.id });
  if (starting.revision !== revisions.starting || head.revision !== revisions.head) add('run-mismatch');
  else if (starting.results[found.id] !== 'GREEN' || head.results[found.id] !== 'RED') add('not-a-regression');
  if (!destination) add('no-destination');
  else if (!destination.exists) add('unknown-element');
  if (!acceptance) add('not-accepted');
  else {
    if (!str(acceptance.reason)) add('no-reason');
    if (!str(acceptance.exit)) add('no-exit');
    if (verified === null || verified.approved === false) add('acceptance-not-verified');
    else {
      if (verified.role !== 'owner' && verified.role !== 'cpo') add('accepter-not-principal');
      if (verified.by !== acceptance?.by) add('approver-mismatch');
    }
  }
  if (!PLAN.has(phase)) add('intake-outside-plan');
  findings.sort((x, y) => (x.kind < y.kind ? -1 : x.kind > y.kind ? 1 : 0));
  const text = findings.map((f) => `${f.kind} ${f.entry}`).join('; ');
  return { verdict: findings.length ? 'FAIL' : 'PASS', applies: true, findings, message: findings.length ? `verify Regression Intake: fail, ${text}` : 'verify Regression Intake: pass' };
};
