// Case controls/T1927 tests: controls/F253
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/soak-judge.mjs');
export const id = 'controls/T1927';
export const tests = ['controls/F253'];
export const title = 'judgeSoak counts the advisory runs that gave a verdict once per revision, passes at the number the setup supplies, reports a short soak with how far it is, and says UNKNOWN, never a pass, for what is incomplete or unreadable';
const mk = (revision, verdict = 'PASS', applied = false) => ({ revision, applied, verdict });
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/soak-judge.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.judgeSoak, 'function', 'soak-judge.mjs exports no judgeSoak');
  const j = (o) => m.judgeSoak({ complete: true, need: 3, runs: [], ...o });
  // enough distinct revisions pass
  let r = j({ runs: [mk('a'), mk('b', 'REPORT'), mk('c', 'FAIL')] });
  assert.deepEqual([r.verdict, r.soaked, r.count, r.need, r.findings], ['PASS', true, 3, 3, []], 'three advisory runs on three revisions did not soak a need of three');
  assert.equal(j({ runs: [mk('a'), mk('b'), mk('c'), mk('d')] }).verdict, 'PASS', 'more than enough did not pass');
  // a revision counts once
  r = j({ runs: [mk('a'), mk('a'), mk('a'), mk('b')] });
  assert.deepEqual([r.verdict, r.soaked, r.count], ['REPORT', false, 2], 'repeated runs of one revision were counted more than once');
  assert.deepEqual(r.findings, [{ kind: 'soak-short', have: 2, need: 3 }], 'the shortfall is not named');
  // what does not count
  for (const [name, x] of [['an applied run', mk('c', 'PASS', true)], ['a run that may have applied', mk('c', 'PASS', null)], ['a run with no verdict', mk('c', null)], ['an UNKNOWN run', mk('c', 'UNKNOWN')]]) {
    r = j({ runs: [mk('a'), mk('b'), x] });
    assert.deepEqual([r.verdict, r.count], ['REPORT', 2], `${name} was counted`);
  }
  // a short soak is never a pass or a fail, also with no runs, and the number is the setup's
  r = j({ runs: [] });
  assert.deepEqual([r.verdict, r.soaked, r.count, r.findings], ['REPORT', false, 0, [{ kind: 'soak-short', have: 0, need: 3 }]]);
  assert.equal(j({ need: 1, runs: [mk('a')] }).verdict, 'PASS'); assert.equal(j({ need: 5, runs: [mk('a'), mk('b'), mk('c'), mk('d')] }).verdict, 'REPORT');
  // UNKNOWN names the cause, is not soaked and wins over a short soak
  const bad = [
    j({ complete: undefined, runs: [mk('a')] }), j({ complete: false, runs: [mk('a'), mk('b'), mk('c')] }), j({ complete: 'yes' }), j({ complete: 1 }),
    j({ runs: undefined }), j({ runs: 'a' }), j({ runs: [null] }), j({ runs: [mk('')] }), j({ runs: [{ applied: false, verdict: 'PASS' }] }), j({ runs: [{ revision: 'a', applied: 'no', verdict: 'PASS' }] }), j({ runs: [{ revision: 'a', applied: false, verdict: 'GOOD' }] }),
    j({ need: undefined }), j({ need: 0 }), j({ need: -1 }), j({ need: 1.5 }), j({ need: '3' }), j({ need: NaN }),
    m.judgeSoak(), m.judgeSoak({}),
  ];
  for (const u of bad) {
    assert.equal(u.verdict, 'UNKNOWN', `${JSON.stringify(u)} was not UNKNOWN`);
    assert.equal(u.soaked, false, 'an UNKNOWN answer is soaked');
    assert.ok(typeof u.reason === 'string' && u.reason, 'an UNKNOWN answer names no cause');
  }
}
