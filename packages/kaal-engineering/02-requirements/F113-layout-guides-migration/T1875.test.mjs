// Case engineering/T1875 tests: engineering/F113
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fixture, tool } from './fixture.mjs';
export const id = 'engineering/T1875';
export const tests = ['engineering/F113'];
export const title = 'the two tools print their whole answer however long it is: more than 64 KB of JSON reaches a pipe complete';
export async function run() {
  const n = 1500;
  const many = Array.from({ length: n }, (_, i) => `00-changes/C${i}-a-long-change-name-to-fill-the-answer/file-${i}.md`);
  const dir = fixture(['AGENTS.md', ...many]);
  const moves = tool('layout-moves.mjs', [dir]);
  assert.ok(moves.out.length > 65536, 'the fixture does not make the answer longer than 64 KB');
  assert.equal(moves.json?.moves.length, n, `layout-moves cut its answer: ${moves.out.length} characters, ${moves.json ? 'parsed' : 'not JSON'}`);
  const repo = fixture(['packages/kaal-x/package.json', 'engineering/refs.txt']);
  writeFileSync(join(repo, 'engineering/refs.txt'), Array.from({ length: n }, (_, i) => `node packages/kaal-x/skills/some-skill/scripts/script-${i}.mjs`).join('\n') + '\n');
  execFileSync('git', ['-C', repo, 'add', '-A']);
  const refs = tool('check-references.mjs', [repo, 'packages/kaal-x']);
  assert.ok(refs.out.length > 65536, 'the fixture does not make the answer longer than 64 KB');
  assert.equal(refs.json?.references.length, n, `check-references cut its answer: ${refs.out.length} characters, ${refs.json ? 'parsed' : 'not JSON'}`);
  assert.equal(refs.code, 1, 'the exit code is lost');
}
