// Case change/T2252 tests: change/G32
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const id = 'change/T2252';
export const tests = ['change/G32'];
export const closes = ['change/G32'];
export const title = 'CTL12 states the SYNC carry rule with its context, that no Case is renamed at the transition and that validated lists come from readRedList';
const rec = (dir, file) => readFileSync(fileURLToPath(new URL(`../../14-operations/controls/${dir}/${file}`, import.meta.url)), 'utf8');
export function run() {
  const ctl12 = rec('CTL12-verify-planned-red', 'CTL12.md');
  assert.ok(ctl12.includes('uncarried-entry'), 'CTL12 does not state the finding uncarried-entry');
  assert.ok(/carr(y|ies)/.test(ctl12) && ctl12.includes('source') && ctl12.includes('context'), 'CTL12 does not state that a SYNC carries entries from a source with its context');
  assert.ok(/no (Case is )?renam/i.test(ctl12), 'CTL12 does not state that no Case is renamed at the transition');
  assert.ok(/readRedList/.test(ctl12), 'CTL12 does not state that the validated lists come from Controls readRedList through the composition');
}
test(id, () => run());
