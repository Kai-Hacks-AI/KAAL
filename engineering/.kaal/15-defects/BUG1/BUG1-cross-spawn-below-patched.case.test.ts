/*---
id: TC10
guid: 038ad923-a26f-4d5e-903d-8c50e892388b
verifies: [d80735ad-6d4c-4f99-a645-429fd6a90d54]
---*/
// Case of BUG1: neither the cross-spawn declared by packages/kaal-hosting nor any cross-spawn entry of the root package-lock.json is inside
// an advisory range of advisory.json. It reads three files and changes nothing. Advisory data is stored beside the Defect, never fetched at test time.
// A missing or unreadable file, an unreadable version or range, or a declared version that is not exact is UNKNOWN, never RED and never GREEN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

type Version = [number, number, number];
const parse = (v: string): Version | null => { const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v.trim()); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null; };
const cmp = (a: Version, b: Version) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
// A range is comma-separated comparators: >=, >, <=, <, = followed by a version. Anything else cannot be judged.
function inRange(version: Version, range: string): boolean | null {
  for (const part of range.split(',')) {
    const m = /^\s*(>=|<=|>|<|=)\s*(\S+)\s*$/.exec(part);
    const bound = m ? parse(m[2]) : null;
    if (!m || !bound) return null;
    const c = cmp(version, bound);
    const ok = m[1] === '>=' ? c >= 0 : m[1] === '<=' ? c <= 0 : m[1] === '>' ? c > 0 : m[1] === '<' ? c < 0 : c === 0;
    if (!ok) return false;
  }
  return true;
}

test('BUG1: no cross-spawn of kaal-hosting or of the root lock is inside an advisory range', (t) => {
  const unknown = (why: string) => t.skip(`UNKNOWN: ${why}`);
  const read = (url: string) => JSON.parse(readFileSync(new URL(url, import.meta.url), 'utf8'));
  let lock: { packages?: Record<string, { version?: string }> };
  let manifest: { dependencies?: Record<string, string> };
  let advisory: { package?: string; advisories?: { vulnerable?: string }[] };
  try { lock = read('../../../../package-lock.json'); } catch { return unknown('the root package-lock.json is unreadable'); }
  try { manifest = read('../../../../packages/kaal-hosting/package.json'); } catch { return unknown('the kaal-hosting package.json is unreadable'); }
  try { advisory = read('./advisory.json'); } catch { return unknown('advisory.json is unreadable'); }
  const name = advisory.package;
  if (typeof name !== 'string' || !Array.isArray(advisory.advisories) || advisory.advisories.length === 0) return unknown('advisory.json states no package or no advisory');
  if (!lock.packages || typeof lock.packages !== 'object') return unknown('the lock holds no packages');

  const found: { where: string; version: string }[] = [];
  const declared = manifest.dependencies?.[name];
  if (typeof declared !== 'string') return unknown(`kaal-hosting declares no ${name}`);
  found.push({ where: `packages/kaal-hosting declares ${name}`, version: declared });
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`)) found.push({ where: path, version: entry.version ?? '' });
  }
  if (found.length < 2) return unknown(`the lock holds no ${name} entry`);
  for (const { where, version } of found) {
    const v = parse(version);
    if (!v) return unknown(`${where} has no exact readable version (${version})`);
    for (const a of advisory.advisories) {
      const hit = typeof a.vulnerable === 'string' ? inRange(v, a.vulnerable) : null;
      if (hit === null) return unknown(`an advisory range is not readable: ${String(a.vulnerable)}`);
      assert.equal(hit, false, `${where} is ${version}, inside the advisory range ${a.vulnerable}`);
    }
  }
});
