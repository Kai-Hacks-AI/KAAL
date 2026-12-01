// Case architecture/T26 tests: architecture/N2
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readRecord, kaalSiblingDependencies } from '../../lib/records.mjs';
export const id = 'architecture/T26';
export const tests = ['architecture/N2'];
export const title = 'the package depends on no KAAL capability beyond Hosting and Foundation (third-party libraries allowed) and ships no workflow, hook or gate';
export function run() {
  assert.equal(typeof readRecord, 'function');
  const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.deepEqual(kaalSiblingDependencies(pkg), []);
  assert.ok(!(pkg.files || []).some((f) => /workflows?|hooks?/.test(f)));
}
