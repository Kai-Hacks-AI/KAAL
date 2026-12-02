// Case controls/T1918 tests: controls/F252
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/merge-route.mjs');
export const id = 'controls/T1918';
export const tests = ['controls/F252'];
export const title = 'judgeMergeRoute allows auto for every kind and direct only for the kinds the policy names, lists the allowed routes when no route is given, fails a direct route of any other kind, and says UNKNOWN, never a pass or a fail, for what is incomplete or unreadable';
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/merge-route.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.judgeMergeRoute, 'function', 'merge-route.mjs exports no judgeMergeRoute');
  const j = (o) => m.judgeMergeRoute({ complete: true, policy: { direct: ['urgent'] }, ...o });
  // the allowed routes, asked without a route
  let r = j({ kind: 'plain' });
  assert.deepEqual([r.verdict, r.allowed, r.findings], ['PASS', ['auto'], []], 'a kind outside the policy was not auto only');
  r = j({ kind: 'urgent' });
  assert.deepEqual([r.verdict, r.allowed, r.findings], ['PASS', ['auto', 'direct'], []], 'a kind in the policy was not auto and direct');
  assert.deepEqual(j({ kind: 'anything', policy: { direct: [] } }).allowed, ['auto'], 'an empty policy allowed a direct merge');
  // auto is allowed for every kind
  for (const kind of ['plain', 'urgent', 'other']) assert.equal(j({ kind, route: 'auto' }).verdict, 'PASS', `auto was refused for ${kind}`);
  // direct only for the named kinds
  assert.equal(j({ kind: 'urgent', route: 'direct' }).verdict, 'PASS', 'direct was refused for a named kind');
  r = j({ kind: 'plain', route: 'direct' });
  assert.equal(r.verdict, 'FAIL', 'direct was allowed for a kind the policy does not name');
  assert.deepEqual(r.findings, [{ kind: 'direct-merge-not-allowed', change: 'plain' }]);
  assert.deepEqual(r.allowed, ['auto'], 'the allowed routes are missing from a failing answer');
  assert.equal(j({ kind: 'Urgent', route: 'direct' }).verdict, 'FAIL', 'kinds were compared with case folding');
  assert.equal(j({ kind: 'urgent ', route: 'direct' }).verdict, 'FAIL', 'kinds were compared after trimming');
  // UNKNOWN, with the cause, nothing allowed
  const unknowns = [
    j({ kind: 'plain', route: 'auto', complete: undefined }), j({ kind: 'plain', route: 'auto', complete: false }), j({ kind: 'plain', route: 'direct', complete: 'yes' }), j({ kind: 'plain', complete: 1 }),
    j({ kind: '' }), j({ kind: undefined }), j({ kind: 3 }), j({ kind: 'plain', route: 'merge' }), j({ kind: 'plain', route: null }),
    j({ kind: 'plain', policy: undefined }), j({ kind: 'plain', policy: {} }), j({ kind: 'plain', policy: { direct: 'urgent' } }), j({ kind: 'plain', policy: { direct: ['a', 'a'] } }), j({ kind: 'plain', policy: { direct: [''] } }), j({ kind: 'plain', policy: { direct: [1] } }), j({ kind: 'plain', policy: [] }),
    m.judgeMergeRoute(), m.judgeMergeRoute({}),
  ];
  for (const u of unknowns) {
    assert.equal(u.verdict, 'UNKNOWN', `${JSON.stringify(u)} was not UNKNOWN`);
    assert.deepEqual(u.allowed, [], 'an UNKNOWN answer allowed a route');
    assert.ok(typeof u.reason === 'string' && u.reason, 'an UNKNOWN answer names no cause');
  }
  assert.equal(j({ kind: 'plain', route: 'direct', complete: false }).verdict, 'UNKNOWN', 'an incomplete fact let FAIL win over UNKNOWN');
}
