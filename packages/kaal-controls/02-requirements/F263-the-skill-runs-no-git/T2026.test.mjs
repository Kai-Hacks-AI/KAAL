// Case controls/T2026 tests: controls/F263
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
let pkg = dirname(fileURLToPath(import.meta.url));
while (!existsSync(join(pkg, 'package.json'))) pkg = dirname(pkg);
export const id = 'controls/T2026';
export const tests = ['controls/F263'];
export const title = 'the Skill scripts run no git: no script imports child_process or starts a process, the registry shim is gone, and the registry library still answers from injected files';
const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : [p]; });
export async function run() {
  const scripts = join(pkg, 'skills', 'kaal-controls', 'scripts');
  const found = [];
  for (const f of files(scripts).filter((p) => /\.mjs$/.test(p))) {
    readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (/child_process|\b(execFileSync|execSync|spawnSync|spawn)\b/.test(l)) found.push(`${relative(pkg, f)}:${i + 1}`); });
  }
  assert.deepEqual(found, [], `a Skill script starts a process:\n${found.join('\n')}`);
  assert.ok(!existsSync(join(scripts, 'registry.mjs')), 'the registry shim scripts/registry.mjs is still present');
  const meta = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  assert.deepEqual((meta.files ?? []).filter((f) => f.includes('scripts/registry.mjs')), [], 'package.json still names the retired shim');
  const lib = await import(pathToFileURL(join(scripts, 'lib', 'registry.mjs')).href);
  assert.equal(typeof lib.registryAt, 'function', 'lib/registry.mjs no longer exports registryAt');
}
