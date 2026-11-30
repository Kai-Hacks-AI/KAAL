// Case controls/T1929 tests: controls/F253
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/soak-judge.mjs');
const STAMP = join(pkg, 'skills/kaal-controls/scripts/stamp.mjs');
export const id = 'controls/T1929';
export const tests = ['controls/F253'];
export const title = 'judgeSoak is pure and deterministic, gives the same answer whatever the order of the runs, and with a need of one agrees with soakProven for every list of runs';
const deepFreeze = (o) => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(deepFreeze); } return o; };
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/soak-judge.mjs is absent');
  const src = readFileSync(FILE, 'utf8');
  assert.doesNotMatch(src, /^\s*(import|export\s.*from)\b/m, 'soak-judge.mjs imports a module');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\b|\bprocess\b|\bfetch\b|\bDate\b|Math\.random/, 'soak-judge.mjs reads the environment, the clock or a service');
  assert.doesNotMatch(src, /KAAL|GitHub|github|workflow|ruleset|Release|WIRE|Promot/, 'soak-judge.mjs names a setup');
  const { judgeSoak } = await import(pathToFileURL(FILE).href);
  const runs = [{ revision: 'a', applied: false, verdict: 'PASS' }, { revision: 'b', applied: false, verdict: 'FAIL' }, { revision: 'a', applied: true, verdict: 'PASS' }, { revision: 'c', applied: null, verdict: 'PASS' }];
  const args = { complete: true, runs, need: 2 };
  const before = JSON.stringify(args);
  const first = judgeSoak(args);
  assert.equal(JSON.stringify(args), before, 'the arguments were changed');
  assert.deepEqual(judgeSoak(deepFreeze(structuredClone(args))), first, 'frozen arguments gave another answer');
  assert.deepEqual(judgeSoak({ need: 2, runs: [...runs].reverse(), complete: true }), first, 'the order of the runs or of the keys changed the answer');
  // the minimum of the stamp is the same judgement at a need of one
  assert.ok(existsSync(STAMP), 'scripts/stamp.mjs is absent');
  const { soakProven } = await import(pathToFileURL(STAMP).href);
  const vs = ['PASS', 'REPORT', 'FAIL', 'UNKNOWN', null];
  const one = (applied, verdict) => ({ run: 'x', revision: 'r', applied, blocked: null, verdict });
  for (const applied of [true, false, null]) for (const verdict of vs) for (const second of [[], [one(false, 'PASS')], [one(true, 'FAIL')]]) {
    const list = [one(applied, verdict), ...second];
    assert.equal(judgeSoak({ complete: true, need: 1, runs: list }).soaked, soakProven(list), `need 1 and soakProven disagree for ${JSON.stringify(list)}`);
  }
}
