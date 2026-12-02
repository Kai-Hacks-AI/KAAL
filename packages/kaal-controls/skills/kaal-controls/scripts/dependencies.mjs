// The actual dependencies between capabilities as findings: every route from one capability to another that is not allowed, one finding for each route.
// Pure: it reads no file, runs no scanner and names no capability. The caller finds the routes and hands over plain data.
const isName = (n) => typeof n === 'string' && n !== '';
const isNames = (l) => Array.isArray(l) && l.every(isName) && new Set(l).size === l.length;
const unknown = (reason) => ({ verdict: 'UNKNOWN', reason, findings: [] });
export function judgeDependencies({ complete, capabilities, allowed, routes } = {}) {
  if (complete !== true) return unknown('scan-incomplete');
  if (!isNames(capabilities) || !isNames(allowed) || !allowed.every((a) => capabilities.includes(a))) return unknown('could-not-judge');
  if (!Array.isArray(routes) || !routes.every((r) => r !== null && typeof r === 'object' && isName(r.from) && isName(r.to) && isName(r.via) && capabilities.includes(r.from))) return unknown('could-not-judge');
  const findings = [...new Set(routes.filter((r) => capabilities.includes(r.to) && r.to !== r.from && !allowed.includes(r.to)).map((r) => `${r.from}>${r.to}:${r.via}`))].sort();
  return findings.length === 0 ? { verdict: 'PASS', findings } : { verdict: 'FAIL', reason: 'dependency', findings };
}
