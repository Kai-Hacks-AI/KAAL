// Case engineering/T1769 tests: engineering/F107
import assert from 'node:assert/strict';
import { product, run as tool } from './fixture.mjs';
export const id = 'engineering/T1769';
export const tests = ['engineering/F107'];
export const title = 'the structure check of the repository names each fault, asks for the public entry points and not an internal script, and never passes on an unreadable product';
export async function run() {
  const bad = tool(['--check', product({ agents: false, dropChapter: true, nameSkill: false })]);
  assert.equal(bad.status, 1, `a faulty product was not exit 1: ${bad.out}`);
  assert.match(bad.out, /AGENTS\.md/, 'the missing AGENTS.md is not named');
  assert.match(bad.out, /What it is/, 'the missing chapter is not named');
  assert.match(bad.out, /widget-skill/, 'the public entry point named nowhere is not named');
  const good = tool(['--check', product()]);
  assert.equal(good.status, 0, `a complete product was not exit 0 (an internal script needs no mention): ${good.out}`);
  const gone = tool(['--check', '/nonexistent-product']);
  assert.equal(gone.status, 2, `an unreadable directory was not exit 2: ${gone.out}`);
}
