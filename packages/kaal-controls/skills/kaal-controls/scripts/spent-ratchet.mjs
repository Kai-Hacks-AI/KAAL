// A ratchet whose baseline is an empty list is spent: its target is achieved and it is not yet retired.
// judgeSpent lists the spent ratchets of a list of ratchets. An empty list of spent ratchets is the green answer.
const isName = (n) => typeof n === 'string' && n !== '';
const isNames = (l) => Array.isArray(l) && l.every(isName) && new Set(l).size === l.length;
const unknown = () => ({ verdict: 'UNKNOWN', reason: 'could-not-judge' });
export function judgeSpent({ ratchets } = {}) {
  if (!Array.isArray(ratchets)) return unknown();
  if (!ratchets.every((r) => r !== null && typeof r === 'object' && isName(r.name))) return unknown();
  if (new Set(ratchets.map((r) => r.name)).size !== ratchets.length) return unknown();
  const spent = ratchets.filter((r) => Array.isArray(r.baseline) && isNames(r.baseline) && r.baseline.length === 0).map((r) => r.name).sort();
  const unreadable = ratchets.filter((r) => r.baseline !== null && !isNames(r.baseline)).map((r) => r.name).sort();
  if (spent.length > 0) return { verdict: 'FAIL', reason: 'spent-not-retired', then: 'preventive', spent, unreadable };
  if (unreadable.length > 0) return { verdict: 'UNKNOWN', reason: 'could-not-judge', spent, unreadable };
  return { verdict: 'PASS', spent, unreadable };
}
