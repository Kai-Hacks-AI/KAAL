// Case change/T2252 tests: change/G32, change/G33
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const id = 'change/T2252';
export const tests = ['change/G32', 'change/G33'];
export const closes = ['change/G32', 'change/G33'];
export const title = 'CTL12 and CTL14 state the SYNC carry rule, the whitespace rule and that no Case is renamed at the transition';
const rec = (dir, file) => readFileSync(fileURLToPath(new URL(`../../14-operations/controls/${dir}/${file}`, import.meta.url)), 'utf8');
export function run() {
  const ctl12 = rec('CTL12-verify-planned-red', 'CTL12.md');
  assert.ok(ctl12.includes('uncarried-entry'), 'CTL12 does not state the finding uncarried-entry');
  assert.ok(/carr(y|ies)/.test(ctl12) && ctl12.includes('source'), 'CTL12 does not state that a SYNC carries entries from a source');
  for (const [name, doc] of [['CTL12', ctl12], ['CTL14', rec('CTL14-verify-red-added', 'CTL14.md')]]) {
    assert.ok(/whitespace/.test(doc), `${name} does not state the whitespace rule`);
  }
  assert.ok(/no (Case is )?renam/i.test(ctl12), 'CTL12 does not state that no Case is renamed at the transition');
}
test(id, () => run());
