// Case change/T7056 tests: change/G29
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const id = 'change/T7056';
export const tests = ['change/G29'];
export const closes = ['change/G29'];
export const title = 'the planned-red judges and their records state the shared name and no longer the retired one';
const pkg = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
export function run() {
  const NEW = 'kaal-controls/red-list@1';
  const OLD = 'kaal-change/planned-red@1';
  for (const f of readdirSync(pkg('lib')).filter((n) => n.endsWith('.mjs'))) {
    assert.ok(!readFileSync(pkg(`lib/${f}`), 'utf8').includes(OLD), `lib/${f} still holds the retired name`);
  }
  for (const [dir, file] of [['CTL12-verify-planned-red', 'CTL12.md'], ['CTL14-verify-red-added', 'CTL14.md']]) {
    const doc = readFileSync(pkg(`14-operations/controls/${dir}/${file}`), 'utf8');
    assert.ok(doc.includes(NEW), `${file} does not state ${NEW}`);
    assert.ok(!doc.includes(OLD), `${file} still states the retired name`);
  }
  assert.ok(readFileSync(pkg('lib/planned-red.mjs'), 'utf8').includes(NEW));
  assert.ok(readFileSync(pkg('lib/red-added.mjs'), 'utf8').includes(NEW));
}
test(id, () => run());
