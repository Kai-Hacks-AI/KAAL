// Case controls/T2025 tests: controls/F262
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const scripts = join(pkg, 'skills/kaal-controls/scripts');
export const id = 'controls/T2025';
export const tests = ['controls/F262'];
export const title = 'spent-ratchet.mjs imports nothing and reads no file, clock, environment or network and names no kind, record, control or path, and the ratchet judges still pass a spent ratchet with spent and then preventive';
export async function run() {
  const file = join(scripts, 'spent-ratchet.mjs');
  assert.ok(existsSync(file), 'scripts/spent-ratchet.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\b|\brequire\(|\bimport\(/m, 'the script imports something');
  assert.doesNotMatch(src, /\b(readFile|writeFile|readdir|Date|process|fetch|setTimeout|Math\.random)\b/, 'the script reads a file, the clock, the environment or the network');
  assert.doesNotMatch(src, /\b(planned|known|regression|PLAN)\b|\b[CITF]\d{2,}\b|\bCTL\d+\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai/, 'the script names a kind, a record, a control or a path');
  const { judgeRun } = await import(pathToFileURL(join(scripts, 'ratchet.mjs')).href);
  const x = judgeRun({ findings: [], baseline: [], previous: [] });
  assert.equal(x.verdict, 'PASS', 'a spent ratchet no longer passes');
  assert.equal(x.spent, true); assert.equal(x.then, 'preventive');
  const { judgeRedRatchet } = await import(pathToFileURL(join(scripts, 'red-ratchet.mjs')).href);
  const y = judgeRedRatchet({ complete: true, observed: [], baseline: [], previous: [] });
  assert.equal(y.verdict, 'PASS', 'a spent list of red Cases no longer passes');
  assert.equal(y.spent, true);
}
