// Case controls/T1908 tests: controls/F250
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const STAMP = join(pkg, 'skills/kaal-controls/scripts/stamp.mjs');
export const id = 'controls/T1908';
export const tests = ['controls/F250'];
export const title = 'judgeStamp adds unproven-preventing exactly when the declared state is PREVENTING and soakProven is false, for every state and every list of up to two runs, and changes nothing else of its answer';
export async function run() {
  assert.ok(existsSync(STAMP), 'scripts/stamp.mjs is absent');
  const { judgeStamp, soakProven } = await import(pathToFileURL(STAMP).href);
  assert.equal(typeof soakProven, 'function', 'stamp.mjs exports no soakProven');
  const verdicts = [null, 'PASS', 'REPORT', 'FAIL', 'UNKNOWN'];
  const flags = [true, false, null];
  const one = [];
  for (const verdict of verdicts) for (const applied of flags) for (const blocked of flags) one.push({ run: 'r', verdict, applied, blocked });
  const lists = [[], ...one.map((a) => [a]), ...one.flatMap((a) => one.map((b) => [a, b]))];
  let preventingWithout = 0;
  for (const declared of ['STOPPED', 'ADVISORY', 'PREVENTING', 'UNKNOWN']) for (const runs of lists) {
    const a = judgeStamp({ declared, runs });
    const has = a.reasons.includes('unproven-preventing');
    const want = declared === 'PREVENTING' && !soakProven(runs);
    assert.equal(has, want, `${declared} ${JSON.stringify(runs)}: unproven-preventing is ${has}, expected ${want}`);
    if (want) preventingWithout += 1;
    // nothing else follows from the soak: a proof placed before a non-empty list changes no field but that one reason
    if (runs.length) {
      const b = judgeStamp({ declared, runs: [{ run: 'proof', verdict: 'PASS', applied: false, blocked: null }, ...runs] });
      assert.deepEqual({ ...b, reasons: [] }, { ...a, reasons: [] }, `${declared} ${JSON.stringify(runs)}: a proof changed a field`);
      assert.deepEqual(b.reasons, a.reasons.filter((x) => x !== 'unproven-preventing'), `${declared} ${JSON.stringify(runs)}: a proof changed a reason other than unproven-preventing`);
    }
  }
  assert.ok(preventingWithout > 0, 'the enumeration never met an unproven preventing control');
}
