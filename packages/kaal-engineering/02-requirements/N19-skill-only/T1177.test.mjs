// Case engineering/T1177 tests: engineering/N19
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(import.meta.url).split('/packages/')[0];
const file = join(root, 'packages/kaal-engineering/skills/kaal-engineering/SKILL.md');
const skill = () => { assert.ok(existsSync(file), 'the Skill packages/kaal-engineering/skills/kaal-engineering/SKILL.md is absent'); return readFileSync(file, 'utf8'); };
export const id = 'engineering/T1177';
export const tests = ['engineering/N19'];
export const title = 'the package is private and ships a Skill only: no bin, no control, no code outside the Skill, and one executable only';
export async function run() {
  const dir = join(root, 'packages/kaal-engineering');
  assert.ok(existsSync(join(dir, 'package.json')), 'packages/kaal-engineering/package.json is absent');
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@kaihacksai/kaal-engineering');
  assert.equal(pkg.private, true, 'the package is private');
  assert.equal(pkg.bin, undefined, 'the package has no command');
  assert.deepEqual([...(pkg.files ?? [])].sort(), ['payload', 'skills'], 'the package ships payload and skills only');
  const scripts = join(dir, 'skills/kaal-engineering/scripts');
  // N19 (amended): the one layout check, and the libraries it needs in scripts/lib (engineering/F274); the one-script limit was a first-version scoping choice.
  const top = existsSync(scripts) ? readdirSync(scripts).sort() : [];
  assert.ok(top.includes('check-layout.mjs') && top.every((n) => n === 'check-layout.mjs' || n === 'lib'), 'scripts holds the layout check and lib only');
  const lib = join(scripts, 'lib');
  if (existsSync(lib)) for (const n of readdirSync(lib)) assert.ok(!readFileSync(join(lib, n), 'utf8').startsWith('#!'), `scripts/lib/${n} is a library and has no shebang`);
  assert.ok(!existsSync(join(dir, '14-operations')), 'the package declares no control');
}
