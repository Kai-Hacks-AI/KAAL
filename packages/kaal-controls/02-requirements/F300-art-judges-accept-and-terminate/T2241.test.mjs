// Case controls/T2241 tests: controls/F300
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const art = join(skill, 'scripts/lib/art.mjs');
const guide = join(skill, 'references/art.md');
export const id = 'controls/T2241';
export const tests = ['controls/F300'];
export const title = "judgeAcceptStep passes a list that did not grow or grew with authorization, fails unauthorized growth, and is UNKNOWN without the fact, without a previous list or with a list that is not unique plain ids";
export async function run() {
  assert.ok(existsSync(art), 'scripts/lib/art.mjs is absent');
  const { judgeAcceptStep: j } = await import(pathToFileURL(art).href);
  const same = j({ baseline: ['a', 'b'], previous: ['a', 'b'], authorized: false });
  assert.equal(same.verdict, 'PASS', 'a list that did not grow is not a pass');
  assert.deepEqual(same.added, [], 'a list that did not grow reports added ids');
  assert.equal(j({ baseline: ['a'], previous: ['a', 'b'], authorized: false }).verdict, 'PASS', 'a shrinking list is not a pass');
  const ok = j({ baseline: ['a', 'c', 'b'], previous: ['a'], authorized: true });
  assert.equal(ok.verdict, 'PASS', 'an authorized growth is not a pass');
  assert.deepEqual(ok.added, ['b', 'c'], 'the added ids are not listed in order');
  const no = j({ baseline: ['a', 'b'], previous: ['a'], authorized: false });
  assert.equal(no.verdict, 'FAIL', 'an unauthorized growth is not a failure');
  assert.equal(no.reason, 'unauthorized-growth');
  assert.equal(no.blocked, true);
  assert.deepEqual(no.added, ['b']);
  for (const a of [undefined, null, 'yes', 1, 0, {}]) {
    const r = j({ baseline: ['a', 'b'], previous: ['a'], authorized: a });
    assert.equal(r.verdict, 'UNKNOWN', `authorized ${JSON.stringify(a)} is not UNKNOWN`);
    assert.equal(r.reason, 'authorization-unknown');
    assert.equal(r.blocked, true);
  }
  assert.equal(j({ baseline: ['a'], previous: ['a'], authorized: undefined }).verdict, 'PASS', 'a carried id asks for authorization again');
  for (const p of [null, undefined]) assert.deepEqual([j({ baseline: ['a'], previous: p, authorized: true }).verdict, j({ baseline: ['a'], previous: p, authorized: true }).reason], ['UNKNOWN', 'no-reference']);
  assert.equal(j({ baseline: ['a'], previous: 'a', authorized: true }).reason, 'incompatible-reference');
  for (const b of [undefined, 'a', ['a', 'a'], ['a', ''], ['a', 1], [null]]) assert.equal(j({ baseline: b, previous: [], authorized: true }).reason, 'baseline-malformed', `baseline ${JSON.stringify(b)} is not malformed`);
  assert.equal(j({ baseline: ['a'], previous: ['a', 'a'], authorized: true }).reason, 'incompatible-reference');
  assert.equal(j().verdict, 'UNKNOWN', 'no argument is not UNKNOWN');
}
