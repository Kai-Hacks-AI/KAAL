// Dispatch Work: the decision of an actor that releases subsequent authorized Work as a handover.
// A pure function. It reads nothing and performs nothing: it answers `dispatch` or `no-act`, and the actor does the rest.
// The consumer supplies the authorization (its own composition of Controls), the handover and the record of handovers already made.
const side = (x) => x && typeof x.id === 'string' && typeof x.revision === 'string' && x.id !== '' && x.revision !== '';
const same = (a, b) => a.id === b.id && a.revision === b.revision;
const pair = (a, b) => same(a.from, b.from) && same(a.to, b.to);
const related = (a, b) => a.from.id === b.from.id && a.to.id === b.to.id;
const valid = (h) => Boolean(h) && side(h.from) && side(h.to);

// decideDispatch({ handover, authorization, dispatched }) -> { act: 'dispatch' | 'no-act', handover, cause }
//   handover:      { from: { id, revision }, to: { id, revision } }, the preceding result and the subsequent Work, as opaque text
//   authorization: { handover, verdict: 'PASS' | 'FAIL' | 'UNKNOWN' }, bound to exactly one handover
//   dispatched:    the list of handovers already made, whatever became of them; it must be a list and every entry a valid handover
// Causes of no-act: refused, unknown, stale, already-dispatched. Only a PASS bound to this exact handover, with a readable record
// that does not hold it, gives `dispatch`. A record with an entry that is not a valid handover is unreliable: unknown, never read as absence.
export function decideDispatch({ handover, authorization, dispatched } = {}) {
  const no = (cause) => ({ act: 'no-act', handover, cause });
  if (!valid(handover)) return no('unknown');
  if (!Array.isArray(dispatched) || !dispatched.every(valid)) return no('unknown');
  if (dispatched.some((d) => pair(d, handover))) return no('already-dispatched');
  if (!authorization || !valid(authorization.handover) || !related(authorization.handover, handover)) return no('unknown');
  if (!pair(authorization.handover, handover)) return no('stale');
  if (authorization.verdict === 'FAIL') return no('refused');
  if (authorization.verdict !== 'PASS') return no('unknown');
  return { act: 'dispatch', handover, cause: null };
}

// allPass({ handover, required, judgements }) -> { handover, verdict, controls }
// An optional building block of composition, not part of the decision: PASS only when every required Control has a PASS for
// exactly this handover, FAIL when one has a FAIL, otherwise UNKNOWN (also when nothing is required). `controls` names the
// Controls that gave the verdict, sorted. A consumer may compose differently and hand any authorization to decideDispatch.
export function allPass({ handover, required = [], judgements = [] } = {}) {
  const out = (verdict, controls = []) => ({ handover, verdict, controls: [...controls].sort() });
  if (!valid(handover) || required.length === 0) return out('UNKNOWN');
  const failed = [], unsure = [];
  for (const c of new Set(required)) {
    const now = judgements.filter((j) => j.control === c && valid(j.handover) && pair(j.handover, handover));
    const v = new Set(now.map((j) => j.verdict));
    if (v.size === 1 && v.has('PASS')) continue;
    (v.size === 1 && v.has('FAIL') ? failed : unsure).push(c);
  }
  if (failed.length) return out('FAIL', failed);
  if (unsure.length) return out('UNKNOWN', unsure);
  return out('PASS');
}
