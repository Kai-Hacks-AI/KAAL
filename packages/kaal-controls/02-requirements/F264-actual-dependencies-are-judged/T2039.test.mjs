// Case controls/T2039 tests: controls/F264
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const scripts = join(pkg, 'skills/kaal-controls/scripts');
export const id = 'controls/T2039';
export const tests = ['controls/F264'];
export const title = 'dependencies.mjs imports nothing, reads no file, clock, environment or network, names no capability, record, control or path and has one export, and its findings are plain ids that the existing ratchet judges: a listed finding passes and a new one fails';
export async function run() {
  const file = join(scripts, 'dependencies.mjs');
  assert.ok(existsSync(file), 'scripts/dependencies.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\b|\brequire\(|\bimport\(/m, 'the script imports something');
  assert.doesNotMatch(src, /\b(readFile|writeFile|readdir|Date|process|fetch|setTimeout|Math\.random)\b/, 'the script reads a file, the clock, the environment or the network');
  assert.doesNotMatch(src, /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal-[a-z]+/, 'the script names a capability, a record, a control or a path');
  assert.equal((src.match(/^export\b/gm) ?? []).length, 1, 'the script has not exactly one export');
  const { judgeDependencies } = await import(pathToFileURL(file).href);
  const { judgeRun } = await import(pathToFileURL(join(scripts, 'ratchet.mjs')).href);
  const found = judgeDependencies({ complete: true, capabilities: ['a', 'b', 'c'], allowed: [], routes: [{ from: 'a', to: 'b', via: 'v1' }] }).findings;
  const same = judgeRun({ findings: found, baseline: ['a>b:v1'], previous: ['a>b:v1'] });
  assert.equal(same.verdict, 'PASS', 'a listed dependency fails the ratchet');
  const second = judgeDependencies({ complete: true, capabilities: ['a', 'b', 'c'], allowed: [], routes: [{ from: 'a', to: 'b', via: 'v1' }, { from: 'a', to: 'b', via: 'v2' }] }).findings;
  const grew = judgeRun({ findings: second, baseline: ['a>b:v1'], previous: ['a>b:v1'] });
  assert.equal(grew.verdict, 'FAIL', 'a new dependency passes the ratchet');
  assert.deepEqual(grew.new, ['a>b:v2'], 'a second route between a listed pair is not a new finding');
  const shrunk = judgeRun({ findings: [], baseline: ['a>b:v1'], previous: ['a>b:v1'] });
  assert.ok(shrunk.stale?.includes('a>b:v1'), 'a removed dependency is not seen as a stale allowance');
}
