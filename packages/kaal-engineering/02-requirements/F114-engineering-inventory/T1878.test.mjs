// Case engineering/T1878 tests: engineering/F114
import assert from 'node:assert/strict';
import { inventory } from './fixture.mjs';
export const id = 'engineering/T1878';
export const tests = ['engineering/F114'];
export const title = 'the inventory is complete in form: a class, an owner and a purpose for each entry, the evidence of an N+1 entry, no required destination, the 28 entries of the 29 Nov census, and core as N+1 with 11 of 12 files';
const CENSUS = ['14-operations', 'acceptance', 'boundaries', 'cases', 'change-isolation', 'collector-capability', 'conformance', 'contracts', 'controls', 'core', 'coverage', 'delivery', 'delivery-admission', 'dependencies', 'execution', 'github', 'guard', 'inventory', 'lanes', 'mnemonics', 'platforms', 'release', 'release-management', 'report', 'research', 'testing', 'verification', 'root-files'];
export async function run() {
  const inv = inventory();
  assert.ok(Array.isArray(inv.entries), 'the inventory has no entries');
  const names = inv.entries.map((e) => e.folder);
  assert.equal(new Set(names).size, names.length, 'a folder is listed twice');
  for (const n of CENSUS) assert.ok(names.includes(n), `${n} is not in the inventory`);
  for (const e of inv.entries) {
    assert.ok(['N+1', 'X', 'content'].includes(e.class), `${e.folder} has no class from N+1, X and content`);
    for (const k of ['owner', 'purpose']) assert.ok(typeof e[k] === 'string' && e[k].trim(), `${e.folder} has no ${k}`);
    assert.ok(Array.isArray(e.consumedBy), `${e.folder} does not record who consumes it`);
    assert.ok(!('destination' in e) || e.class !== 'X' || e.destination === undefined, `${e.folder} is an X that requires a destination`);
    if (e.class === 'N+1') {
      assert.ok(typeof e.source === 'string' && e.source.startsWith('packages/'), `${e.folder} does not name its source package`);
      for (const k of ['equal', 'of']) assert.ok(Number.isInteger(e[k]) && e[k] >= 0, `${e.folder} has no ${k} count`);
      assert.ok(Array.isArray(e.missing), `${e.folder} does not list what is missing`);
      assert.equal(typeof e.traceable, 'boolean', `${e.folder} does not say whether it is traceable`);
    }
  }
  const core = inv.entries.find((e) => e.folder === 'core');
  assert.equal(core.class, 'N+1');
  assert.equal(core.source, 'packages/kaal-core/payload');
  assert.deepEqual([core.equal, core.of], [11, 12], 'core is not 11 of 12 files');
  assert.deepEqual(core.missing, ['core/LOVE.md']);
  assert.equal(core.traceable, false, 'core is called traceable before a deployment makes it');
  assert.equal(inv.entries.find((e) => e.folder === 'release-management').owner, 'Release');
  assert.equal(inv.entries.filter((e) => e.class === 'N+1').length, 1, 'only core is a candidate for N+1 on 29 Nov');
}
