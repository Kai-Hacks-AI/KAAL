// Case controls/T2038 tests: controls/F264
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2038';
export const tests = ['controls/F264'];
export const title = 'judgeDependencies lists each route between capabilities that is not allowed as a sorted unique from>to:via finding, ignores libraries, self routes and allowed targets, and is UNKNOWN for an incomplete scan or a malformed input';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/dependencies.mjs');
  assert.ok(existsSync(file), 'scripts/dependencies.mjs is absent');
  const { judgeDependencies: j } = await import(pathToFileURL(file).href);
  const capabilities = ['a', 'b', 'c', 'f', 'h'];
  const allowed = ['f', 'h'];
  const base = { complete: true, capabilities, allowed };
  const ok = j({ ...base, routes: [] });
  assert.deepEqual(ok, { verdict: 'PASS', findings: [] }, 'no route is not a pass with no findings');
  const only = j({ ...base, routes: [{ from: 'a', to: 'f', via: 'v1' }, { from: 'c', to: 'h', via: 'v2' }, { from: 'a', to: 'lodash', via: 'v3' }, { from: 'b', to: 'b', via: 'v4' }] });
  assert.deepEqual(only, { verdict: 'PASS', findings: [] }, 'an allowed target, a library or a self route is a finding');
  const bad = j({ ...base, routes: [{ from: 'c', to: 'a', via: 'v1' }, { from: 'a', to: 'b', via: 'v2' }, { from: 'a', to: 'b', via: 'v2' }, { from: 'a', to: 'b', via: 'v3' }, { from: 'f', to: 'a', via: 'v4' }, { from: 'a', to: 'f', via: 'v5' }] });
  assert.equal(bad.verdict, 'FAIL'); assert.equal(bad.reason, 'dependency');
  assert.deepEqual(bad.findings, ['a>b:v2', 'a>b:v3', 'c>a:v1', 'f>a:v4'], 'the findings are not the sorted unique from>to:via of the forbidden routes, one for each route');
  const swapped = j({ ...base, routes: [{ from: 'f', to: 'a', via: 'v4' }, { from: 'a', to: 'b', via: 'v3' }, { from: 'c', to: 'a', via: 'v1' }, { from: 'a', to: 'b', via: 'v2' }] });
  assert.deepEqual(swapped.findings, bad.findings, 'the order of the routes changes the answer');
  const frozen = Object.freeze({ ...base, capabilities: Object.freeze([...capabilities]), allowed: Object.freeze([...allowed]), routes: Object.freeze([Object.freeze({ from: 'a', to: 'b', via: 'v1' })]) });
  assert.deepEqual(j(frozen).findings, ['a>b:v1'], 'a frozen input is not accepted');
  for (const [what, input] of [
    ['an incomplete scan', { ...base, complete: false, routes: [] }],
    ['no completeness', { capabilities, allowed, routes: [] }],
    ['no routes list', { ...base }],
    ['a route from a name that is not a capability', { ...base, routes: [{ from: 'zz', to: 'a', via: 'v1' }] }],
    ['a route with an empty target', { ...base, routes: [{ from: 'a', to: '', via: 'v1' }] }],
    ['a route without via', { ...base, routes: [{ from: 'a', to: 'b' }] }],
    ['a route with an empty via', { ...base, routes: [{ from: 'a', to: 'b', via: '' }] }],
    ['an allowed name that is not a capability', { complete: true, capabilities, allowed: ['q'], routes: [] }],
    ['a repeated capability', { complete: true, capabilities: ['a', 'a'], allowed: [], routes: [] }],
  ]) {
    const r = j(input);
    assert.equal(r.verdict, 'UNKNOWN', `${what} is not UNKNOWN`);
    assert.deepEqual(r.findings, [], `${what} lists a finding`);
  }
  assert.equal(j({ ...base, complete: false, routes: [] }).reason, 'scan-incomplete');
  assert.equal(j({ ...base }).reason, 'could-not-judge');
  assert.equal(j().verdict, 'UNKNOWN', 'no input is not UNKNOWN');
}
