// Case controls/T2115 tests: controls/F277
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2115';
export const tests = ['controls/F277'];
export const title = 'the Controls package README states the Judge / Actor / HAPTIC table once, with the three actor kinds and the full mnemonic';
export function run() {
  const text = readFileSync(join(pkg, 'README.md'), 'utf8');
  const rows = text.split('\n').filter((l) => /^\|\s*HAPTIC\b/.test(l));
  assert.equal(rows.length, 1, `the README states HAPTIC in ${rows.length} table rows, expected 1`);
  for (const w of ['Judge', 'Actor']) assert.ok(new RegExp(`^\\|\\s*${w}\\b`, 'm').test(text), `no ${w} row`);
  assert.ok(text.includes('Human < Agent < Program To Improve Controls'), 'the mnemonic is not preserved');
  for (const k of ['Human', 'Agent', 'Program']) assert.ok(rows[0].includes(k), `HAPTIC row omits ${k}`);
}
