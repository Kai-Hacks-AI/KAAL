// Case controls/T2074 tests: controls/F267
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2074';
export const tests = ['controls/F267'];
export const title = 'shim-callers.mjs imports nothing, reads no file, clock, environment or network, names no capability, record, control or path, has one export, and its findings are plain ids that the existing ratchet judges';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/shim-callers.mjs');
  assert.ok(existsSync(file), 'scripts/shim-callers.mjs is absent');
  const source = readFileSync(file, 'utf8');
  assert.doesNotMatch(source, /^\s*import\b|\brequire\(|\bimport\(/m, 'the judge imports something');
  assert.doesNotMatch(source, /\bprocess\b|\bDate\b|\bfetch\b|\bchild_process\b|\bnode:|readFile|writeFile|Math\.random/, 'the judge reads a file, the clock, the environment or the network');
  assert.doesNotMatch(source, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+/, 'the judge names a capability, a record, a control or a path');
  const mod = await import(pathToFileURL(file).href);
  assert.deepEqual(Object.keys(mod), ['judgeShimCallers'], 'the judge has more or less than one export');
  const { judgeRun } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/ratchet.mjs')).href);
  const files = [{ path: 'a.mjs', text: "import x from 'p/s.mjs';" }, { path: 'b.mjs', text: "import x from 'p/s.mjs';" }];
  const found = mod.judgeShimCallers({ complete: true, shims: ['p/s.mjs'], files }).findings;
  assert.equal(judgeRun({ findings: found, baseline: ['a.mjs>p/s.mjs', 'b.mjs>p/s.mjs'], previous: ['a.mjs>p/s.mjs', 'b.mjs>p/s.mjs'] }).verdict, 'PASS', 'listed callers do not pass the ratchet');
  assert.notEqual(judgeRun({ findings: found, baseline: ['a.mjs>p/s.mjs'], previous: ['a.mjs>p/s.mjs'] }).verdict, 'PASS', 'a new caller passes the ratchet');
  assert.deepEqual(judgeRun({ findings: found.slice(0, 1), baseline: found, previous: found }).stale, ['b.mjs>p/s.mjs'], 'a removed caller is not a stale allowance');
}
