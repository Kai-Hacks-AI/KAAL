// Case engineering/T1887 tests: engineering/F114
import assert from 'node:assert/strict';
import { inventory } from './fixture.mjs';
export const id = 'engineering/T1887';
export const tests = ['engineering/F114'];
export const title = 'the inventory is complete in form: a census date, and for each entry a class, an owner, a purpose and who consumes it; an N+1 entry says whether its provenance is a candidate or verified, and a verified one names its revision';
export async function run() {
  const inv = inventory();
  assert.match(inv.census ?? '', /^\d{4}-\d{2}-\d{2}/, 'the inventory does not say the date of its census');
  assert.ok(Array.isArray(inv.entries) && inv.entries.length > 0, 'the inventory has no entries');
  const names = inv.entries.map((e) => e.folder);
  assert.equal(new Set(names).size, names.length, 'a folder is listed twice');
  for (const e of inv.entries) {
    assert.ok(['N+1', 'X', 'content'].includes(e.class), `${e.folder} has no class from N+1, X and content`);
    for (const k of ['owner', 'purpose']) assert.ok(typeof e[k] === 'string' && e[k].trim(), `${e.folder} has no ${k}`);
    assert.ok(Array.isArray(e.consumedBy), `${e.folder} does not record who consumes it`);
    if (e.class === 'X') assert.ok(!('destination' in e), `${e.folder} is an X that names a destination: an X needs an owner and a purpose, not a product destination`);
    if (e.class !== 'N+1') { assert.ok(!('provenance' in e), `${e.folder} is not N+1 and claims a provenance`); continue; }
    assert.ok(typeof e.source === 'string' && e.source.startsWith('packages/'), `${e.folder} does not name its source package`);
    for (const k of ['equal', 'of']) assert.ok(Number.isInteger(e[k]) && e[k] >= 0, `${e.folder} has no ${k} count`);
    assert.ok(Array.isArray(e.missing) && e.equal + e.missing.length <= e.of, `${e.folder} counts more files than its source has`);
    assert.ok(['candidate', 'verified'].includes(e.provenance), `${e.folder} does not say whether its provenance is a candidate or verified: byte equality is not provenance`);
    if (e.provenance === 'verified') assert.ok(typeof e.revision === 'string' && /^[0-9a-f]{7,40}$/.test(e.revision) && typeof e.deployedBy === 'string', `${e.folder} is verified without the source revision and what deployed it`);
    else assert.ok(!('revision' in e), `${e.folder} is a candidate and names a revision`);
  }
}
