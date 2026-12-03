// Case engineering/T2276 tests: engineering/F278
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const BASELINE = join(repo, 'engineering/placement/os-need.ratchet.json');
export const id = 'engineering/T2276';
export const tests = ['engineering/F278'];
export const title = 'the platform-need Ratchet baseline lists only Hosting test files that exist and still carry a declaration, and has an adoption line';
export async function run() {
  assert.ok(existsSync(BASELINE), 'engineering/placement/os-need.ratchet.json does not exist');
  const r = JSON.parse(readFileSync(BASELINE, 'utf8'));
  assert.ok(Array.isArray(r.baseline) && new Set(r.baseline).size === r.baseline.length, 'the baseline is a list of unique names');
  for (const f of r.baseline) {
    assert.ok(existsSync(join(repo, f)), `${f} no longer exists but is in the baseline`);
    assert.match(readFileSync(join(repo, f), 'utf8'), /^\/\/\s*os-need:/m, `${f} no longer declares a need and must leave the baseline`);
  }
  assert.ok(Array.isArray(r.history) && r.history.length > 0 && r.history[0].from === null, 'the history starts with the adoption line');
}
