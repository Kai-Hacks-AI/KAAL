// Decides, from facts about the candidates and main, what the Dispatcher does next for the promotion slot (release/C227, release/I71). A pure function: no read, no write, no clock.
// It is the step before decideRaise and raiseAll, not a replacement of them. It authorizes nothing: `advance` means the integration evidence holds, not that anything may merge.
//
// facts: { main, open: [{ number, head, base }], candidates: [{ collector, tip, order, containsMain, sync, integration }] }
//   sync: null or { number, state: 'open' | 'merged' | 'closed', approved, conflicts: 'none' | 'resolved' | 'unresolved', head }
//   integration: null or { candidate, main, verdict: 'PASS' | 'REPORT' | 'FAIL' | 'UNKNOWN' }, evidence of one candidate tip against one main tip.
// decision: { action: 'wait' | 'sync' | 'verify' | 'hold' | 'advance' | 'none', collector?, reason?, detail?, main?, held: [{ collector, reason, detail }] }
const SHA = /^[0-9a-f]{40}$/;
const bad = (what) => ({ action: 'hold', reason: 'facts-unreadable', detail: what, held: [] });
export function decideNext(facts) {
  if (!facts || !SHA.test(String(facts.main)) || !Array.isArray(facts.open) || !Array.isArray(facts.candidates)) return bad('the facts are not the facts of a decision');
  // One active promotion: while the slot is taken nothing is synchronized and every candidate stays a draft.
  if (facts.open.length > 0) return { action: 'wait', reason: 'slot-taken', detail: `#${facts.open[0].number}`, held: [] };
  const [c] = [...facts.candidates].sort((a, b) => a.order - b.order);
  if (!c) return { action: 'none', held: [] };
  if (!SHA.test(String(c.tip))) return bad(`the tip of ${c.collector}`);
  const hold = (reason, detail = '') => ({ action: 'hold', collector: c.collector, reason, detail, held: [{ collector: c.collector, reason, detail }] });
  // A SYNC of this candidate is open: never a second one, and a person decides it.
  if (c.sync && c.sync.state === 'open') {
    if (c.sync.conflicts === 'unresolved') return hold('conflict-unresolved', `#${c.sync.number}`);
    if (c.sync.approved !== true) return hold('sync-awaiting-approval', `#${c.sync.number}`);
    return { action: 'wait', collector: c.collector, reason: 'sync-merging', detail: `#${c.sync.number}`, held: [] };
  }
  // Behind main: one SYNC, for the main that is now. A candidate that already contains main gets no merge commit.
  if (c.containsMain !== true) return { action: 'sync', collector: c.collector, main: facts.main, held: [] };
  // Evidence counts only for this candidate tip and this main tip; anything else is stale and the candidate is verified again.
  const e = c.integration;
  if (!e || e.candidate !== c.tip || e.main !== facts.main) return { action: 'verify', collector: c.collector, main: facts.main, held: [] };
  if (e.verdict === 'PASS') return { action: 'advance', collector: c.collector, held: [] };
  if (e.verdict === 'FAIL' || e.verdict === 'REPORT') return hold('integration-failed');
  return hold('evidence-unreadable');
}
