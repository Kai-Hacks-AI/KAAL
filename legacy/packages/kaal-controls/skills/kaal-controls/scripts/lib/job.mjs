// The common model of the AID Actors: a Job Run is commissioned from a Job Definition with Work and parameters; the Actor returns a Job Report.
// Pure functions over opaque text. They read nothing, perform nothing and judge no ledger. The fields are the minimum identity needs, not a schema.
const text = (x) => typeof x === 'string' && x !== '';
const pair = (x) => Boolean(x) && text(x.id) && text(x.revision);

// validRun(x): its own identity, a Job Definition (identity and revision), a Work (identity and revision) and parameters as text, possibly empty.
export const validRun = (x) => Boolean(x) && text(x.id) && pair(x.definition) && pair(x.work) && typeof x.parameters === 'string';

// equivalent(a, b): two valid Runs with the same Job Definition, Work and parameters, whatever their own identities. Equivalence is not identity.
export const equivalent = (a, b) => validRun(a) && validRun(b) && a.definition.id === b.definition.id && a.definition.revision === b.definition.revision
  && a.work.id === b.work.id && a.work.revision === b.work.revision && a.parameters === b.parameters;

// validReport(x): a valid Run, an outcome, and for a complete report the evidence and the revision actually acted on.
export function validReport(x) {
  if (!x || !validRun(x.run)) return false;
  if (x.outcome === 'complete') return text(x.evidence) && x.actedOn === x.run.work.revision;
  return x.outcome === 'incomplete' && (x.actedOn === undefined || x.actedOn === x.run.work.revision);
}

// reportsReliable(reports): a list whose every entry is a valid Report. An empty list is reliable.
export const reportsReliable = (reports) => Array.isArray(reports) && reports.every(validReport);
