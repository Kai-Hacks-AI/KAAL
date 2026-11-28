// Case release/T1802 tests: release/C202. The records of checks 1 and 2 declare no station here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1802';
export const tests = ['release/C202'];
export const title = 'CTL23, CTL37, CTL38, CTL39 and CTL42 declare no station, so each declares at its own swap';
export async function run() {
  for (const p of ['CTL23-verify-delivery/CTL23', 'CTL37-verify-freshness/CTL37', 'CTL38-verify-synchronization/CTL38', 'CTL39-verify-auto-merge-method/CTL39', 'CTL42-verify-github-alone/CTL42']) {
    const text = readFileSync(join(repo, `engineering/release-management/04-controls/${p}.md`), 'utf8');
    assert.doesNotMatch(text, /^stations:/m, `${p}: no declaration before its own swap`);
  }
}
