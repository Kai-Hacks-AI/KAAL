/*---
id: TC9
guid: 1db21d06-9883-484c-ab4d-76ad2029018e
verifies: [d98dbf90-3771-4fe3-b6b6-25e2c77afcc1]
---*/
// Case of BUG2: no minimatch entry of the root package-lock.json is inside an advisory range of advisory.json.
// It reads two files and changes nothing. Advisory data is stored beside the Defect, never fetched at test time.
// A missing or unreadable lock, advisory or version is UNKNOWN, never RED and never GREEN.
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

test('BUG2: no minimatch entry of the root lock is inside an advisory range', (t) => {
  const unknown = (why: string) => t.skip(`UNKNOWN: ${why}`);
  let lock: { packages?: Record<string, { version?: string }> };
  let advisory: { package?: string; advisories?: { vulnerable?: string }[] };
  try { lock = JSON.parse(readFileSync(new URL('../../../../package-lock.json', import.meta.url), 'utf8')); } catch { return unknown('the root package-lock.json is unreadable'); }
  try { advisory = JSON.parse(readFileSync(new URL('./advisory.json', import.meta.url), 'utf8')); } catch { return unknown('advisory.json is unreadable'); }
  const name = advisory.package;
  if (typeof name !== 'string' || !Array.isArray(advisory.advisories) || advisory.advisories.length === 0) return unknown('advisory.json states no package or no advisory');
  if (!lock.packages || typeof lock.packages !== 'object') return unknown('the lock holds no packages');
  const entries = Object.entries(lock.packages).filter(([path]) => path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`));
  if (entries.length === 0) return unknown(`the lock holds no ${name} entry`);
  for (const [path, entry] of entries) {
    const version = parse(entry.version ?? '');
    if (!version) return unknown(`${path} has no readable version`);
    for (const a of advisory.advisories) {
      const hit = typeof a.vulnerable === 'string' ? inRange(version, a.vulnerable) : null;
      if (hit === null) return unknown(`an advisory range is not readable: ${String(a.vulnerable)}`);
      assert.equal(hit, false, `${path} resolves ${entry.version}, inside the advisory range ${a.vulnerable}`);
    }
  }
});
