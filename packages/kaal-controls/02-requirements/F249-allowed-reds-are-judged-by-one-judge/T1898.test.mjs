// Case controls/T1898 tests: controls/F249
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const S = join(pkg, 'skills/kaal-controls/scripts');
export const id = 'controls/T1898';
export const tests = ['controls/F249'];
export const title = 'the accepted kind is the ratchet and adds nothing to it: a baseline of Case ids gives the same missing and stale through the census as unallowed and stale through judgeAllowedRed';
export async function run() {
  assert.ok(existsSync(join(S, 'tdd.mjs')), 'skills/kaal-controls/scripts/tdd.mjs is absent');
  const { judgeAllowedRed } = await import(pathToFileURL(join(S, 'tdd.mjs')).href);
  const { judgeCensus } = await import(pathToFileURL(join(S, 'census.mjs')).href);
  const cases = [
    { baseline: ['a', 'b'], red: ['a', 'b'] },
    { baseline: ['a', 'b'], red: ['a'] },
    { baseline: ['a'], red: ['a', 'c'] },
    { baseline: [], red: ['x'] },
    { baseline: ['a', 'b'], red: ['b', 'c', 'd'] },
  ];
  for (const { baseline, red } of cases) {
    const census = judgeCensus({ declared: baseline, scans: [{ source: 'run', items: red, skipped: [] }] });
    const observed = [...new Set([...baseline, ...red])].map((id) => ({ id, state: red.includes(id) ? 'RED' : 'GREEN' }));
    const t = judgeAllowedRed({ complete: true, observed, allowed: [{ kind: 'accepted', holder: 'r/1', open: true, entries: baseline.map((id) => ({ id, reference: 'r/1' })) }] });
    assert.deepEqual(t.findings.filter((f) => f.kind === 'unallowed').map((f) => f.id), census.missing.map((m) => m.item), `unallowed differs from the census missing for ${JSON.stringify({ baseline, red })}`);
    assert.deepEqual(t.findings.filter((f) => f.kind === 'stale').map((f) => f.id), census.stale, `stale differs from the census for ${JSON.stringify({ baseline, red })}`);
    assert.equal(t.verdict, census.verdict, `the verdicts differ for ${JSON.stringify({ baseline, red })}`);
  }
}
