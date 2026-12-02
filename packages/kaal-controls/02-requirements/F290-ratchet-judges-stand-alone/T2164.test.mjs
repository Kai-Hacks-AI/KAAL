// Case controls/T2164 tests: controls/F289, controls/F290
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
export const id = 'controls/T2164';
export const tests = ['controls/F289', 'controls/F290'];
export const title = 'adapter.md points to ratchet.md, SKILL.md does not name it, and the four ratchet judges import only ratchet.mjs, read nothing, name no platform and keep their exports';
const EXPORTS = { 'ratchet.mjs': ['applyBaseline', 'judgeAdoption', 'judgeProgress', 'judgeRetirement', 'judgeRun'], 'judge-ratchet.mjs': ['judgeRatchetStep'], 'red-ratchet.mjs': ['judgeRedRatchet'], 'spent-ratchet.mjs': ['judgeSpent'] };
export async function run() {
  const adapter = readFileSync(join(skill, 'references/adapter.md'), 'utf8');
  assert.match(adapter, /ratchet\.md[^\n]*Adopting|Adopting[^\n]*ratchet\.md|adopts? (the )?ratchet[^\n]*ratchet\.md/i, 'adapter.md does not point to ratchet.md');
  assert.doesNotMatch(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /references\/ratchet\.md/, 'SKILL.md names ratchet.md: it is at its word limit and is not changed');
  for (const [file, names] of Object.entries(EXPORTS)) {
    const path = [join(skill, 'scripts/lib', file), join(skill, 'scripts', file)].find(existsSync);
    assert.ok(path, `${file} is at neither scripts/lib nor scripts`);
    const text = readFileSync(path, 'utf8');
    const imports = [...text.matchAll(/^\s*import\s[^;]*?from\s+'([^']+)'|import\(\s*'([^']+)'\s*\)/gm)].map((m) => m[1] ?? m[2]);
    assert.ok(imports.every((i) => i === './ratchet.mjs'), `${file} imports something other than ./ratchet.mjs: ${imports.join(', ')}`);
    assert.doesNotMatch(text, /node:|process\.|require\(|readFile|writeFile|spawn|exec\(|\bfetch\(/, `${file} reads a file, runs a command or uses the platform`);
    assert.doesNotMatch(text, /\bKAAL\b|GitHub|workflow|ruleset|\.github|engineering\/|packages\//, `${file} names a platform, a repository or a capability`);
    const mod = await import(pathToFileURL(path).href);
    assert.deepEqual(Object.keys(mod).sort(), names, `${file} has other exports than ${names.join(', ')}`);
  }
}
