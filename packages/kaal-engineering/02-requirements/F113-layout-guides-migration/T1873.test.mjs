// Case engineering/T1873 tests: engineering/F113
import assert from 'node:assert/strict';
import { HOSTING, HOSTING_MOVES, fixture, judge, findings, tool, tracked } from './fixture.mjs';
export const id = 'engineering/T1873';
export const tests = ['engineering/F113'];
export const title = 'layout-moves lists the moves of a hosting-shaped package and changes nothing; with --apply it moves each file and overwrites none, and the check then has nothing the layout does not have';
export async function run() {
  const dir = fixture(HOSTING);
  const dry = tool('layout-moves.mjs', [dir]);
  assert.equal(dry.code, 1, `the dry run does not end non-zero while something is unplaced: ${dry.out}`);
  const got = Object.fromEntries((dry.json?.moves ?? []).map((m) => [m.from, m.to]));
  assert.deepEqual(got, HOSTING_MOVES, 'the moves are not the expected ones');
  assert.deepEqual([...dry.json.unplaced].sort(), ['05-src/AGENTS.md', 'kaal/Hosting.md', 'kaal/register.md'], 'a file with no home, or whose home depends on its purpose, is not left unplaced');
  assert.deepEqual(dry.json.conflicts, [], 'a conflict is invented');
  assert.deepEqual(tracked(dir).sort(), [...HOSTING].sort(), 'the dry run changed the folder');
  const applied = tool('layout-moves.mjs', ['--apply', dir]);
  assert.equal(applied.code, 1, 'applying does not end non-zero while something is unplaced');
  const after = tracked(dir);
  for (const [from, to] of Object.entries(HOSTING_MOVES)) { assert.ok(after.includes(to), `${to} is absent after applying`); assert.ok(!after.includes(from), `${from} is still there`); }
  for (const keep of ['AGENTS.md', 'tsconfig.json', '.gitignore', '05-src/AGENTS.md', 'kaal/Hosting.md']) assert.ok(after.includes(keep), `${keep} was moved`);
  assert.deepEqual(findings(judge(dir).out).filter((f) => f.includes('does not have')).map((f) => f.split(' ')[0]), ['kaal'], 'the check says something besides kaal is not in the layout:'+judge(dir).out);
  const clash = fixture(['AGENTS.md', '00-changes/a.md', '01-changes/a.md', '01-changes/b.md']);
  const c = tool('layout-moves.mjs', ['--apply', clash]);
  assert.equal(c.code, 1);
  assert.deepEqual(c.json.conflicts, [{ from: '00-changes/a.md', to: '01-changes/a.md' }], 'the overwrite is not reported');
  assert.deepEqual(tracked(clash).sort(), ['00-changes/a.md', '01-changes/a.md', '01-changes/b.md', 'AGENTS.md'], 'a file was overwritten or lost');
  assert.equal(tool('layout-moves.mjs', ['/nonexistent/folder']).code, 2, 'an unreadable folder is not UNKNOWN');
}
