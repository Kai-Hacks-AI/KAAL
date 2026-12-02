// Case controls/T2132 tests: controls/F281
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2132';
export const tests = ['controls/F281'];
export const title = 'approvalStatus tells what became of the approval of a Work: never approved, standing, withdrawn, superseded, or UNKNOWN for an unreliable record or an unreadable Work; not yet approved is not UNKNOWN';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const { approvalStatus } = await import(pathToFileURL(file).href);
  const work = { id: 'w1', revision: 'r2' };
  const s = (approved, w = work) => approvalStatus({ work: w, approved });
  assert.equal(s([]), 'never-approved');
  assert.equal(s([{ id: 'w9', revision: 'r2' }]), 'never-approved');
  assert.equal(s([{ ...work }]), 'standing');
  assert.equal(s([{ ...work, withdrawn: false }]), 'standing');
  assert.equal(s([{ ...work, withdrawn: true }]), 'withdrawn');
  assert.equal(s([{ id: 'w1', revision: 'r1' }]), 'superseded', 'an approval of an earlier revision is not an approval of this one');
  assert.equal(s([{ id: 'w1', revision: 'r1' }, { ...work, withdrawn: true }]), 'withdrawn');
  assert.equal(s([{ id: 'w1', revision: 'r1' }, { ...work }]), 'standing');
  for (const bad of [undefined, null, 'x', {}, [null], [{}], [{ id: 'w1' }], [{ ...work }, { id: '' }]]) assert.equal(s(bad), 'unknown', `${JSON.stringify(bad)}`);
  for (const w of [undefined, null, {}, { id: 'w1' }, { id: 'w1', revision: 2 }]) assert.equal(approvalStatus({ work: w, approved: [] }), 'unknown');
}
