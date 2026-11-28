// Case engineering/T1773 tests: engineering/F107
import assert from 'node:assert/strict';
import { product, pack, run as tool } from './fixture.mjs';
export const id = 'engineering/T1773';
export const tests = ['engineering/F107'];
export const title = 'packed documentation that names a capability the artifact does not ship is exit 1, judged against what the artifact ships, not the repository';
export async function run() {
  // the repository is clean; the packed documents name an entry point nothing ships
  const clean = product();
  const r1 = tool(['--check', clean, '--packed', pack(product({ ghost: true }))]);
  assert.equal(r1.status, 1, `packed documents naming an unshipped capability were not exit 1: ${r1.out}`);
  assert.match(r1.out, /packed artifact[^\n]*ghost-tool/, `the unshipped capability is not named as a fault of the packed artifact: ${r1.out}`);
  // the repository ships the skill and documents it; the pack leaves the skill out, so the packed documents name what the artifact does not ship
  const full = product();
  const r2 = tool(['--check', full, '--packed', pack(product({ shipSkills: false }))]);
  assert.equal(r2.status, 1, `packed documents naming a skill the artifact omits were not exit 1: ${r2.out}`);
  assert.match(r2.out, /packed artifact[^\n]*widget-skill/, `the skill the artifact omits is not named as a fault of the packed artifact: ${r2.out}`);
}
