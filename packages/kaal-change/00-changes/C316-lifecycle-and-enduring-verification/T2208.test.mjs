// Case change/T2208 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const id = 'change/T2208';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'CTL17 and CTL18 exist, are designed and advisory, state ownership, and say RED is Controls ART by id and reference';
const rec = (dir, file) => readFileSync(fileURLToPath(new URL(`../../14-operations/controls/${dir}/${file}`, import.meta.url)), 'utf8');
export function run() {
  const a = rec('CTL17-verify-change-folder', 'CTL17.md');
  const b = rec('CTL18-verify-continuity', 'CTL18.md');
  for (const [name, doc] of [['CTL17', a], ['CTL18', b]]) {
    assert.ok(/status: designed/.test(doc), `${name} is not designed`);
    assert.ok(/advisory/.test(doc), `${name} is not advisory`);
    assert.ok(/imports nothing/i.test(doc), `${name} does not state that it imports nothing from another capability`);
  }
  assert.ok(/open, closing/.test(a) && /registration-not-passive/.test(a) && /target-kind-in-change-folder/.test(a), 'CTL17 does not state closure, passive registration and orientation');
  assert.ok(/element-not-verified/.test(b) && /mixed-evidence/.test(b) && /record-removed/.test(b), 'CTL18 does not state continuity and history');
  assert.ok(/ART/.test(b) && /id and reference/.test(b), 'CTL18 does not say RED is Controls ART by id and reference');
}
test(id, () => run());
