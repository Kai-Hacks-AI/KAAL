// Case engineering/T1771 tests: engineering/F107
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { run as tool } from './fixture.mjs';
export const id = 'engineering/T1771';
export const tests = ['engineering/F107'];
export const title = 'the scoring counts the executables an answer names by exact name, and a name inside another name does not count';
export async function run() {
  const w = mkdtempSync(join(tmpdir(), 'f107-'));
  const list = join(w, 'exe.json'); writeFileSync(list, JSON.stringify(['judge-mode.mjs', 'stamp.mjs', 'ratchet.mjs']));
  const answer = join(w, 'answer.txt'); writeFileSync(answer, 'It ships judge-mode.mjs and stamp.mjs, and judge-ratchet.mjs for ratchets.');
  const under = tool(['--score', answer, '--executables', list, '--min', '3']);
  assert.equal(under.status, 1, `two of three under --min 3 was not exit 1: ${under.out}`);
  assert.match(under.out, /ratchet\.mjs/, 'the missed executable is not named');
  assert.match(under.out, /2 of 3/, 'the count is not stated');
  const over = tool(['--score', answer, '--executables', list, '--min', '2']);
  assert.equal(over.status, 0, `two of three at --min 2 was not exit 0: ${over.out}`);
  const bad = tool(['--score', join(w, 'none.txt'), '--executables', list, '--min', '1']);
  assert.equal(bad.status, 2, `an unreadable answer was not exit 2: ${bad.out}`);
}
