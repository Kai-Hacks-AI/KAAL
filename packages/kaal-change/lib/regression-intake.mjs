// change/verify Regression Intake (change/CTL16, change/F121 to F128): a pure judge of the intake of a regression into its element.
// The acceptance written in the PLAN is a claim; only the verified fact supplied from outside makes it effective (F123, F128).
const PLAN = new Set(['PLAN', 'PLAN-amendment']);
const PHASES = new Set(['PLAN', 'PLAN-amendment', 'DO', 'ACT', 'HOTFIX', 'WIRE', 'PROMOTION', 'SYNC']);
const unknown = (cause) => ({ verdict: 'UNKNOWN', applies: true, findings: [], message: `verify Regression Intake: unknown, ${cause}` });
const str = (v) => typeof v === 'string' && v !== '';
const run = (r) => r !== null && typeof r === 'object' && r.schema === 'kaal-testing/run@1' && str(r.revision) && r.results !== null && typeof r.results === 'object' && Object.values(r.results).every((v) => v === 'GREEN' || v === 'RED');
// What cannot be judged is UNKNOWN naming the cause, never a pass.
const invalid = ({ phase, found, revisions, starting, head, destination, acceptance, verified }) => {
  if (!PHASES.has(phase)) return `the phase ${String(phase)} is not given or not known`;
  if (found === null || typeof found !== 'object' || !str(found.id) || !str(found.change)) return 'the found Case is not given with an id and a Change';
  if (revisions === null || typeof revisions !== 'object' || !str(revisions.starting) || !str(revisions.head)) return 'the revisions of the Change are not given';
  if (!run(starting) || !run(head)) return 'a run record is not kaal-testing/run@1 with a revision and GREEN or RED results';
  if (destination !== null && destination !== undefined) {
    if (typeof destination !== 'object' || (destination.kind !== 'control' && destination.kind !== 'defect')) return 'the destination kind is not control or defect';
    if (typeof destination.exists !== 'boolean') return 'the destination does not say whether the element exists';
  }
  if (acceptance !== null && (acceptance === undefined || typeof acceptance !== 'object' || !str(acceptance.revision))) return 'the acceptance is not given with the revision that carries it';
  if (verified !== null && (verified === undefined || typeof verified !== 'object' || !str(verified.by) || typeof verified.role !== 'string' || typeof verified.approved !== 'boolean' || verified.accepts === null || typeof verified.accepts !== 'object' || !str(verified.accepts.id) || !str(verified.accepts.revision))) return 'the verified fact is not given with by, role, approved and the Case and revision it accepts';
  return null;
};
export const judgeRegressionIntake = (facts = {}) => {
  const cause = invalid(facts);
  if (cause) return unknown(cause);
  const { phase, found, revisions, starting, head, destination, acceptance, verified } = facts;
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
      if (verified.accepts.id !== found.id) add('approval-for-other-case');
      if (verified.accepts.revision !== acceptance?.revision) add('approval-for-other-revision');
    }
  }
  if (!PLAN.has(phase)) add('intake-outside-plan');
  findings.sort((x, y) => (x.kind < y.kind ? -1 : x.kind > y.kind ? 1 : 0));
  const text = findings.map((f) => `${f.kind} ${f.entry}`).join('; ');
  return { verdict: findings.length ? 'FAIL' : 'PASS', applies: true, findings, message: findings.length ? `verify Regression Intake: fail, ${text}` : 'verify Regression Intake: pass' };
};
