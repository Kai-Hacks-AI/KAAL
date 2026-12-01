// Case release/T1418 tests: release/C131
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BASELINE, findingsOf, readTree } from '../../05-src/triggers/verify-triggers.mjs';
export const id = 'release/T1418';
export const tests = ['release/C131'];
export const title = 'no workflow of the repository uses pull_request_target (the baseline file has ended with release/C267)';
export async function run() {
  const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
  // release/C267: the ratchet has ended and the baseline file is gone; the workflows hold no use of pull_request_target at all (plain mode fails any)
  assert.deepEqual(findingsOf(readTree(`${repo}/.github/workflows`)), [], 'a workflow uses pull_request_target');
}
