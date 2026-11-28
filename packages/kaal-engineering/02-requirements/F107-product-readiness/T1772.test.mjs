// Case engineering/T1772 tests: engineering/F107
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { product, pack, run as tool } from './fixture.mjs';
export const id = 'engineering/T1772';
export const tests = ['engineering/F107'];
export const title = 'the structure check reads the content of the packed documents: a readable pack missing or carrying wrong documentation is exit 1, never a pass';
export async function run() {
  const check = (p, tgz) => tool(['--check', p, '--packed', tgz]);
  const good = product();
  assert.equal(check(good, pack(good)).status, 0, 'a good pack was not exit 0');
  const noAgents = product();
  const t1 = pack(product({ agents: false })); // the pack lacks AGENTS.md although the repository has it
  const r1 = check(noAgents, t1);
  assert.equal(r1.status, 1, `a pack without AGENTS.md was not exit 1: ${r1.out}`);
  assert.match(r1.out, /AGENTS\.md/, 'the missing packed AGENTS.md is not named');
  const lacking = product({ dropChapter: true });
  const r2 = check(lacking, pack(lacking));
  assert.equal(r2.status, 1, `a packed README without a chapter was not exit 1: ${r2.out}`);
  assert.match(r2.out, /What it is/, 'the missing packed chapter is not named');
  const ghost = product({ ghost: true });
  const r3 = check(ghost, pack(ghost));
  assert.equal(r3.status, 1, `a document naming an entry point the package does not ship was not exit 1: ${r3.out}`);
  assert.match(r3.out, /ghost-tool/, 'the entry point the package does not ship is not named');
  const stale = product();
  const t4 = pack(stale);
  writeFileSync(join(stale, 'README.md'), '# widget\n\nrewritten after the pack\n');
  const r4 = check(stale, t4);
  assert.equal(r4.status, 1, `packed documents that differ from the repository were not exit 1: ${r4.out}`);
  assert.match(r4.out, /differ/, 'the difference between packed and repository documents is not named');
  const bad = tool(['--check', good, '--packed', '/nonexistent.tgz']);
  assert.equal(bad.status, 2, `an unreadable tarball was not exit 2: ${bad.out}`);
}
