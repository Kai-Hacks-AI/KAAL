// Are Cases really green? Pure over the Cases that apply and the observations of Testing: observed: { 'release/T123': 'GREEN' | 'RED' | 'UNKNOWN' }. An exit code is never a verdict.
// The answer is { verdict, progress, findings, message }; whether it matters for an ACT is the judge's.

export function casesAreGreen({ applicable, observed }) {
  if (!applicable?.length) return { verdict: 'UNKNOWN', applies: true, progress: { red: 0, green: 0, unknown: 0 }, findings: [{ id: '-', reason: 'no Case applies, so nothing can be really green' }], message: 'cannot judge: no Case applies' };
  const findings = [];
  for (const c of applicable) {
    if (c.parked) findings.push({ id: c.id, reason: 'still planned red (a .red.mjs file)', fail: true });
    else if (observed?.[c.id] === 'RED') findings.push({ id: c.id, reason: 'observed RED', fail: true });
    else if (observed?.[c.id] !== 'GREEN') findings.push({ id: c.id, reason: 'not observed green', fail: false });
  }
  const failed = findings.filter((f) => f.fail);
  const progress = { red: failed.length, green: applicable.length - findings.length, unknown: findings.length - failed.length };
  if (failed.length) return { verdict: 'FAIL', applies: true, progress, findings, message: `finish your work first: ${failed.map((f) => f.id).join(', ')} of ${applicable.length} applicable Cases are not really green` };
  if (findings.length) return { verdict: 'UNKNOWN', applies: true, progress, findings, message: `cannot judge: ${findings.map((f) => f.id).join(', ')} not observed green` };
  return { verdict: 'PASS', applies: true, progress, findings: [] };
}

// Is the work of all the carried Changes finished: every Case that applies to any of them really green? The Cases of the Changes are judged together.
export function applicableCasesAreGreen({ changes, observed }) {
  const all = new Map();
  for (const c of changes) for (const k of c.applicable) all.set(k.id, { ...k, parked: Boolean(k.parked || all.get(k.id)?.parked) });
  const applicable = [...all.values()].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  return casesAreGreen({ applicable, observed });
}

// The observation of Testing as the judge may trust it (release/C125, tolerant of both schemas by release/C328). `file` is what `observe` of Testing wrote: { observed, evidence }, read as data, never by importing Testing.
// It reads `observed`, `evidence.revision`, `evidence.expectedRevision`, `evidence.catalog` ({ complete, findings, unobservable }), and, when they are there, `schema`, `evidence.intact` and `evidence.execution`; nothing else.
// Both versions 1 and 2 of Testing's observation schema are accepted, read by the version suffix of the schema name and not by the producer's name (this judge never names Testing, release/T1379); a file that names any other version is not accepted. In @1 `execution.complete` also stood for integrity; in @2 it is execution only and `intact` is its own fact.
// The answer is { reason } when the evidence cannot be used at all (missing, not the contracted shape, a schema not accepted, not intact, of another revision): nothing may be read from it, a RED included.
// Otherwise { observed, incomplete } where `incomplete` is a sentence when the catalog is not exactly complete or the execution did not finish: a RED Case still stands (RED execution is evidence, not an absence of it), but no PASS may rest on it.
const OBSERVATION_2_FACTS = ['intact', 'integrity'];
const OBSERVATION_SCHEMA = /^[a-z][a-z-]*\/observation@(1|2)$/;
export function observationOf(file) {
  if (file === undefined) return { reason: "Testing's observation of the Cases at this revision is not available" };
  if (file && file.schema !== undefined && !(typeof file.schema === 'string' && OBSERVATION_SCHEMA.test(file.schema))) return { reason: `Testing's observation names a schema this judge does not read (${String(file.schema)})` };
  const e = file?.evidence;
  if (!file || typeof file.observed !== 'object' || file.observed === null || Array.isArray(file.observed) || !e || typeof e !== 'object' || !e.catalog || typeof e.catalog !== 'object') return { reason: "Testing's observation is not the shape the contract names (observed, and evidence with a catalog)" };
  if (file.schema === undefined) return { reason: "Testing's observation names no schema, so it cannot be read as any version (the assembler states the schema explicitly): no evidence" };
  if (typeof e.revision !== 'string' || e.revision === '' || typeof e.expectedRevision !== 'string' || e.expectedRevision === '' || e.revision !== e.expectedRevision) return { reason: "Testing's observation is not for this revision (revision and expectedRevision are absent or differ)" };
  // observation@2 (named, or shown by any of its facts) supports no PASS without explicit valid facts (release/C328): a missing or malformed fact is not a positive one.
  const v2 = file.schema === undefined ? OBSERVATION_2_FACTS.some((k) => k in e) || (e.execution && typeof e.execution === 'object' && ['requested', 'ran', 'problems'].some((k) => k in e.execution)) : /@2$/.test(file.schema);
  if (typeof file.schema === 'string' && /@1$/.test(file.schema) && (OBSERVATION_2_FACTS.some((k) => k in e) || (e.execution && typeof e.execution === 'object' && ['requested', 'ran', 'problems'].some((k) => k in e.execution)))) return { reason: "Testing's observation names version 1 but holds version 2 facts: schema and evidence contradict each other, no evidence" };
  if (v2 && !(e.intact === true && Array.isArray(e.integrity) && e.integrity.length === 0)) return { reason: "Testing's observation@2 does not state positive integrity (intact is not true, or integrity is not an empty list): no evidence" };
  if (e.intact === false) return { reason: "Testing's observation is not intact (the evidence is not what was asked for, or not of what was examined): no evidence" };
  const c = e.catalog;
  const unfinished = v2 ? (e.execution && typeof e.execution === 'object' && e.execution.complete === true ? undefined : 'the execution is not stated complete') : (e.execution && typeof e.execution === 'object' && e.execution.complete === false ? 'the execution did not finish' : undefined);
  if (c.complete === true) return unfinished ? { observed: file.observed, incomplete: unfinished } : { observed: file.observed };
  const named = [...(Array.isArray(c.findings) ? c.findings.map((f) => `${f?.kind ?? 'finding'}${f?.id ? ` ${f.id}` : ''}`) : []), ...(Array.isArray(c.unobservable) ? c.unobservable.map((f) => `unobservable ${f}`) : [])];
  return { observed: file.observed, incomplete: `the catalog of Cases is not complete${named.length ? ` (${named.join(', ')})` : ''}${unfinished ? `; ${unfinished}` : ''}` };
}
