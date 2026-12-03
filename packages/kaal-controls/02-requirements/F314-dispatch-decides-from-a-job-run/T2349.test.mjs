// Case controls/T2349 tests: controls/F314
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2349';
export const tests = ['controls/F314'];
export const title = 'runForHandover turns a handover into a Run whose Work is the subsequent Work with its revision and whose parameters name the preceding result with its revision, so that two handovers are equivalent exactly when Definition, subsequent Work, its revision and the preceding result with its revision agree, whatever their own identities, and gives nothing for an invalid input';
export async function run() {
  const dir = join(pkg, 'skills/kaal-controls/scripts/lib');
  assert.ok(existsSync(join(dir, 'dispatch-run.mjs')), 'dispatch-run.mjs is absent');
  const { runForHandover } = await import(pathToFileURL(join(dir, 'dispatch-run.mjs')).href);
  const { validRun, equivalent } = await import(pathToFileURL(join(dir, 'job.mjs')).href);
  const h = (o = {}) => ({ from: { id: 'p', revision: 'a' }, to: { id: 'w', revision: 'r' }, ...o });
  const def = { id: 'dispatch-def', revision: 'v1' };
  const r1 = runForHandover({ id: 'run-1', definition: def, handover: h() });
  assert.equal(validRun(r1), true); assert.deepEqual(r1.work, { id: 'w', revision: 'r' }); assert.deepEqual(r1.definition, def); assert.equal(r1.id, 'run-1');
  assert.ok(r1.parameters.includes('p') && r1.parameters.includes('a'), 'the parameters name the preceding result and its revision');
  const eq = (a, b) => equivalent(a, b);
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: def, handover: h() })), true, 'the Run\'s own identity is not part of it');
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: def, handover: h({ to: { id: 'w', revision: 'r2' } }) })), false, 'another revision of the Work');
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: def, handover: h({ to: { id: 'w9', revision: 'r' } }) })), false, 'another Work');
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: def, handover: h({ from: { id: 'p', revision: 'b' } }) })), false, 'another revision of the preceding result');
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: def, handover: h({ from: { id: 'q', revision: 'a' } }) })), false, 'another preceding result');
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: { id: 'dispatch-def', revision: 'v2' }, handover: h() })), false, 'another Definition revision');
  assert.equal(eq(r1, runForHandover({ id: 'run-2', definition: { id: 'other', revision: 'v1' }, handover: h() })), false, 'another Definition');
  assert.notEqual(runForHandover({ id: 'x', definition: def, handover: h({ from: { id: 'p', revision: 'a@b' } }) }).parameters, runForHandover({ id: 'x', definition: def, handover: h({ from: { id: 'p@a', revision: 'b' } }) }).parameters, 'two different preceding results never collide in one text');
  for (const bad of [undefined, {}, { id: '', definition: def, handover: h() }, { id: 'x', definition: { id: 'd' }, handover: h() }, { id: 'x', definition: def, handover: { from: { id: 'p', revision: 'a' } } }, { id: 'x', definition: def, handover: h({ to: { id: '', revision: 'r' } }) }, { id: 'x', definition: def, handover: h({ from: { id: 'p' } }) }]) assert.equal(runForHandover(bad), undefined, JSON.stringify(bad));
  const input = { id: 'x', definition: def, handover: h() }; const before = JSON.stringify(input); runForHandover(input); assert.equal(JSON.stringify(input), before, 'an input was changed');
}
