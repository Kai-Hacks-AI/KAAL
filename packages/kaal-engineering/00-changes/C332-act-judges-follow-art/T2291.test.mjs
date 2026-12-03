// Case engineering/T2291 tests: engineering/F279
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const rec = (n, slug) => readFileSync(`${repo}/engineering/release-management/04-controls/CTL${n}-${slug}/CTL${n}.md`, 'utf8');
export const id = 'engineering/T2291';
export const tests = ['engineering/F279'];
export const title = 'the records of the four ACT controls do not say designed, and CTL24 records the forged-verdict residual risk with its owner';
export async function run() {
  for (const [n, slug] of [['24', 'hold-act'], ['29', 'demand-act'], ['30', 'limit-act'], ['31', 'verify-act']]) {
    assert.doesNotMatch(rec(n, slug), /^status:\s*designed\s*$/m, `CTL${n} still says designed while its judge runs`);
  }
  const t = rec('24', 'hold-act');
  assert.match(t, /Residual risk/, 'CTL24 has a Residual risk paragraph');
  assert.match(t, /forged/i);
  assert.match(t, /owner/i);
}
