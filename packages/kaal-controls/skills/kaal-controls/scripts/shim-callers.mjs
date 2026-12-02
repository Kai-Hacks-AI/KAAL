const isName = (n) => typeof n === 'string' && n !== '';
const unknown = (reason) => ({ verdict: 'UNKNOWN', reason, findings: [] });
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;
export function judgeShimCallers({ complete, shims, files } = {}) {
  if (complete !== true) return unknown('scan-incomplete');
  if (!Array.isArray(shims) || !shims.every(isName) || new Set(shims).size !== shims.length) return unknown('could-not-judge');
  if (!Array.isArray(files) || !files.every((f) => f !== null && typeof f === 'object' && isName(f.path) && typeof f.text === 'string')) return unknown('could-not-judge');
  const findings = new Set();
  for (const { path, text } of files) {
    for (const [, specifier] of text.matchAll(SPECIFIER)) {
      for (const shim of shims) {
        if (path === shim || path.endsWith(`/${shim}`)) continue;
        if (specifier === shim || specifier.endsWith(`/${shim}`)) findings.add(`${path}>${shim}`);
      }
    }
  }
  const list = [...findings].sort();
  return list.length === 0 ? { verdict: 'PASS', findings: list } : { verdict: 'FAIL', reason: 'shim-caller', findings: list };
}
