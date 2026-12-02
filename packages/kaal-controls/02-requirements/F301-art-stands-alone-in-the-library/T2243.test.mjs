// Case controls/T2243 tests: controls/F301
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const skill = join(pkg, 'skills/kaal-controls');
const art = join(skill, 'scripts/lib/art.mjs');
const guide = join(skill, 'references/art.md');
export const id = 'controls/T2243';
export const tests = ['controls/F301'];
export const title = "art.mjs is a library in scripts/lib that imports nothing, reads nothing and knows no reason, kind or platform, has exactly its two exports, no other library imports it, and red-ratchet.mjs and ratchet.mjs keep their exports";
export async function run() {
  assert.ok(existsSync(art), 'scripts/lib/art.mjs is absent');
  assert.ok(!existsSync(join(skill, 'scripts/art.mjs')), 'art.mjs is also directly in scripts/');
  const text = readFileSync(art, 'utf8');
  assert.deepEqual([...text.matchAll(/^\s*import\s[^;]*?from\s+'([^']+)'|import\(\s*'([^']+)'\s*\)/gm)], [], 'art.mjs imports something');
  assert.doesNotMatch(text, /node:|process\.|require\(|readFile|writeFile|spawn|exec\(|\bfetch\(|Date\.now|new Date/, 'art.mjs reads a file, runs a command or uses the platform or a clock');
  assert.doesNotMatch(text, /\bKAAL\b|GitHub|workflow|ruleset|\.github|engineering\/|packages\//, 'art.mjs names a platform, a repository or a capability');
  assert.doesNotMatch(text, /\b(planned|known|regression|PLAN|kind|schema|holder)\b/i, 'art.mjs names a reason, a kind or a holder');
  assert.doesNotMatch(text, /#!\/|process\.argv/, 'art.mjs has a command line');
  const mod = await import(pathToFileURL(art).href);
  assert.deepEqual(Object.keys(mod).sort(), ['judgeAcceptStep', 'judgeTerminated'], 'art.mjs has other exports than its two');
  const red = await import(pathToFileURL(join(skill, 'scripts/red-ratchet.mjs')).href);
  assert.deepEqual(Object.keys(red).sort(), ['judgeRedRatchet'], 'red-ratchet.mjs has changed its exports');
  const rat = await import(pathToFileURL(join(skill, 'scripts/ratchet.mjs')).href);
  assert.deepEqual(Object.keys(rat).sort(), ['applyBaseline', 'judgeAdoption', 'judgeProgress', 'judgeRetirement', 'judgeRun'], 'ratchet.mjs has changed its exports');
  const scripts = join(skill, 'scripts');
  const { readdirSync } = await import('node:fs');
  for (const dir of [scripts, join(scripts, 'lib')]) for (const f of readdirSync(dir).filter((x) => x.endsWith('.mjs') && x !== 'art.mjs')) assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /\bart\.mjs\b/, `${f} imports art.mjs`);
}
