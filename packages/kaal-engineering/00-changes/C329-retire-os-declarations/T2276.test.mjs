// Case engineering/T2276 tests: engineering/F278
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const BASELINE = join(repo, 'engineering/placement/os-need.ratchet.json');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export const id = 'engineering/T2276';
export const tests = ['engineering/F278'];
export const title = 'the discovery script exists, and the platform-need Ratchet baseline equals the Hosting test files whose first line is an os-need header, has an adoption line, and carries the consumer configuration';
export async function run() {
  assert.ok(existsSync(BASELINE), 'engineering/placement/os-need.ratchet.json does not exist');
  assert.ok(existsSync(join(repo, 'engineering/placement/os-need/discover.mjs')), 'the discovery script does not exist');
  const r = JSON.parse(readFileSync(BASELINE, 'utf8'));
  const listed = walk(join(repo, 'packages/kaal-hosting/04-test')).filter((f) => /\.test\.[mc]?[jt]s$/.test(f)).filter((f) => /^\/\/\s*os-need:/.test(readFileSync(f, 'utf8').split('\n', 1)[0])).map((f) => relative(repo, f).split('\\').join('/')).sort();
  assert.deepEqual([...r.baseline].sort(), listed, 'the baseline and the discovered list differ: a removed header removes its name in the same Change');
  assert.ok(Array.isArray(r.history) && r.history.length > 0 && r.history[0].from === null, 'the history starts with the adoption line');
  assert.equal(r.mode, 'ratchet');
  assert.equal(r.previous, 'base', 'the previous baseline is read from the base branch, never the pull request head');
  assert.equal(r.onUnreadable, 'unknown');
  assert.equal(r.atZero, 'judgeRetirement');
}
