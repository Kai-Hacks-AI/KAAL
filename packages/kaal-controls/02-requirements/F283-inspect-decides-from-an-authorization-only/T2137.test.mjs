// Case controls/T2137 tests: controls/F283
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2137';
export const tests = ['controls/F283'];
export const title = 'a Job Run is identified by its Job Definition identity and revision as well as its Work, revision and parameters: authorizations for a different Job Definition never authorize, even when Work, revision and parameters coincide, while the Run own identity is not part of equivalence';
const run0 = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'scope=all', ...o });
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/inspect.mjs');
  assert.ok(existsSync(file), 'inspect.mjs is absent');
  const { decideInspect } = await import(pathToFileURL(file).href);
  const R = run0();
  const d = (authorization) => decideInspect({ run: R, authorization });
  const diffs = [{ definition: { id: 'd2', revision: 'v1' } }, { definition: { id: 'd1', revision: 'v2' } }];
  for (const x of diffs) {
    const r = d({ run: run0(x), verdict: 'PASS' });
    assert.equal(r.act, 'no-act', `an authorization for ${JSON.stringify(x)} authorized this Run`); assert.equal(r.cause, 'unknown');
  }
  assert.equal(d({ run: run0({ id: 'run-other' }), verdict: 'PASS' }).act, 'inspect', 'the Run own identity was taken for part of equivalence');
  assert.equal(d({ run: run0({ id: '' }), verdict: 'PASS' }).cause, 'unknown', 'an authorization for a malformed Run authorized');
  assert.equal(d({ run: run0({ definition: { id: 'd1', revision: 'v1', note: 'x' } }), verdict: 'PASS' }).act, 'inspect', 'extra fields of a Definition reference changed equivalence');
  assert.equal(decideInspect({ run: run0({ definition: { id: 'd2', revision: 'v1' } }), authorization: { run: R, verdict: 'PASS' } }).act, 'no-act', 'the Definition was not distinguished');
}
