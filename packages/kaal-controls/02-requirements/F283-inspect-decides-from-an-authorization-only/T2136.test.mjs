// Case controls/T2136 tests: controls/F283
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2136';
export const tests = ['controls/F283'];
export const title = 'the inspection decision is deterministic and changes no input, and several Job Runs of different Job Definitions or parameters may inspect the same revision, each authorized only by an authorization for it';
const run0 = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'scope=all', ...o });
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/inspect.mjs');
  assert.ok(existsSync(file), 'inspect.mjs is absent');
  const { decideInspect } = await import(pathToFileURL(file).href);
  const R = run0();
  const input = { run: R, authorization: { run: R, verdict: 'PASS' } }; const before = JSON.stringify(input);
  const r1 = decideInspect(input); const r2 = decideInspect(input);
  assert.deepEqual(r1, r2); assert.equal(JSON.stringify(input), before, 'an input was changed');
  assert.equal(r1.act, 'inspect');
  const others = [run0({ id: 'run-2', parameters: 'scope=part' }), run0({ id: 'run-3', parameters: 'responsibility=security' }), run0({ id: 'run-4', definition: { id: 'd2', revision: 'v1' } })];
  for (const o of others) {
    assert.equal(decideInspect({ run: o, authorization: { run: o, verdict: 'PASS' } }).act, 'inspect', 'a Run on the same revision was not authorized by its own authorization');
    assert.equal(decideInspect({ run: o, authorization: { run: R, verdict: 'PASS' } }).act, 'no-act', 'an authorization for another Run authorized this one');
    assert.equal(decideInspect({ run: R, authorization: { run: o, verdict: 'PASS' } }).act, 'no-act', 'an authorization for this Run was taken from another');
  }
}
