// Case controls/T1920 tests: controls/F252
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/merge-route.mjs');
export const id = 'controls/T1920';
export const tests = ['controls/F252'];
export const title = 'judgeMergeRoute is pure and deterministic: it imports nothing, names no setup, leaves its arguments unchanged, runs on frozen arguments, and gives the same answer whatever the order of its keys and of policy.direct';
const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/merge-route.mjs is absent');
  const src = readFileSync(FILE, 'utf8');
  assert.doesNotMatch(src, /^\s*(import|export\s.*from)\b/m, 'merge-route.mjs imports a module');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\b|\bprocess\b|\bfetch\b|\bDate\b|Math\.random/, 'merge-route.mjs reads the environment, the clock or a service');
  assert.doesNotMatch(src, /KAAL|GitHub|github|workflow|ruleset|hotfix|Hotfix|WIRE|Promot/, 'merge-route.mjs names a setup or a kind of change');
  const { judgeMergeRoute } = await import(pathToFileURL(FILE).href);
  const args = { complete: true, kind: 'urgent', route: 'direct', policy: { direct: ['urgent', 'other'] } };
  const before = JSON.stringify(args);
  const first = judgeMergeRoute(args);
  assert.equal(JSON.stringify(args), before, 'the arguments were changed');
  assert.deepEqual(judgeMergeRoute(deepFreeze(structuredClone(args))), first, 'frozen arguments gave another answer');
  assert.deepEqual(judgeMergeRoute({ policy: { direct: ['other', 'urgent'] }, route: 'direct', kind: 'urgent', complete: true }), first, 'the order of keys or of policy.direct changed the answer');
  const bad = deepFreeze({ complete: true, kind: 'plain', route: 'direct', policy: { direct: ['urgent'] } });
  assert.equal(judgeMergeRoute(bad).verdict, 'FAIL');
  assert.deepEqual(judgeMergeRoute(bad), judgeMergeRoute(bad), 'two calls gave two answers');
}
