// Case controls/T2242 tests: controls/F300
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const art = join(skill, 'scripts/lib/art.mjs');
const guide = join(skill, 'references/art.md');
export const id = 'controls/T2242';
export const tests = ['controls/F300'];
export const title = "judgeTerminated passes a complete run with no red, fails with the outstanding reds in order, and is UNKNOWN when incomplete, malformed, duplicated, empty or when a Case did not run to its assertion";
export async function run() {
  assert.ok(existsSync(art), 'scripts/lib/art.mjs is absent');
  const { judgeTerminated: j } = await import(pathToFileURL(art).href);
  const o = (id, state) => ({ id, state });
  const pass = j({ complete: true, observed: [o('a', 'GREEN'), o('b', 'GREEN')] });
  assert.equal(pass.verdict, 'PASS', 'a complete run with no red is not a pass');
  assert.deepEqual(pass.outstanding, []);
  assert.equal(pass.blocked, false);
  const fail = j({ complete: true, observed: [o('c', 'RED'), o('a', 'GREEN'), o('b', 'RED')] });
  assert.equal(fail.verdict, 'FAIL', 'an outstanding red is not a failure');
  assert.equal(fail.reason, 'outstanding-red');
  assert.deepEqual(fail.outstanding, ['b', 'c']);
  assert.equal(fail.blocked, true);
  const unknown = (arg, reason) => { const r = j(arg); assert.equal(r.verdict, 'UNKNOWN', `${reason}: not UNKNOWN`); assert.equal(r.reason, reason); assert.equal(r.blocked, true); };
  unknown({ complete: false, observed: [o('a', 'GREEN')] }, 'run-incomplete');
  unknown({ observed: [o('a', 'GREEN')] }, 'run-incomplete');
  unknown({ complete: 'yes', observed: [o('a', 'GREEN')] }, 'run-incomplete');
  unknown({ complete: true, observed: 'a' }, 'observed-malformed');
  unknown({ complete: true, observed: [{ id: 'a', state: 'PASS' }] }, 'observed-malformed');
  unknown({ complete: true, observed: [{ id: '', state: 'RED' }] }, 'observed-malformed');
  unknown({ complete: true, observed: [null] }, 'observed-malformed');
  unknown({ complete: true, observed: [o('a', 'RED'), o('a', 'RED')] }, 'observed-duplicate');
  unknown({ complete: true, observed: [] }, 'nothing-observed');
  unknown({ complete: true, observed: [o('a', 'GREEN'), o('b', 'UNKNOWN')] }, 'case-did-not-run-to-its-assertion');
  unknown({ complete: true, observed: [o('a', 'RED'), o('b', 'UNKNOWN')] }, 'case-did-not-run-to-its-assertion');
  assert.equal(j().verdict, 'UNKNOWN', 'no argument is not UNKNOWN');
}
