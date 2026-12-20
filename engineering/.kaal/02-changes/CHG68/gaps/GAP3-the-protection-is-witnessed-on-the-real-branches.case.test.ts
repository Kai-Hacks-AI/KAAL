/*---
id: TC746
guid: 4f4406f3-dc7c-4b75-bff0-0810e9c00311
verifies: [39e0b3e6-6186-45e2-88e3-009108741105]
---*/
// Change Test Case of CHG68: it dies with the Change. It reads the witness list and holds that every protection is witnessed on the real protected branches, with an honest kind and an evidence slot.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const here = new URL('../', import.meta.url).pathname;
const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const load = (p: string) => (existsSync(join(here, p)) ? JSON.parse(readFileSync(join(here, p), 'utf8')) : null);

const file = join(here, 'witnesses.md');
const rows = () => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter((l) => /^\|/.test(l) && !/^\|[-\s|]+\|?$/.test(l) && !/^\| *Protection/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())) : []);
const protections = ['a pull request needs an approval', 'a code owner must review', 'an unresolved thread blocks', 'a red required check blocks', 'a branch behind its base is blocked', 'a force-push is refused', 'a deletion is refused', 'code scanning blocks a deliberate alert', 'a merge queue group runs the required checks', 'no bypass actor'];
test('the witness list exists with one row for each protection on main and on a collector', () => {
  assert.ok(existsSync(file), 'witnesses.md exists');
  const r = rows();
  for (const p of protections) for (const b of ['main', 'collector']) assert.ok(r.some((c) => c[0] === p && c[1] === b), p + ' on ' + b);
});
test('each row says what is tried, the expected block, an honest kind and an evidence slot', () => {
  const r = rows();
  assert.ok(r.length >= protections.length * 2, 'the rows exist');
  for (const c of r) {
    assert.equal(c.length, 6, c.join(' | '));
    assert.ok(c[2].length > 0 && c[3].length > 0, 'tried and expected: ' + c[0]);
    assert.ok(['demonstrated', 'inferred', 'not demonstrated'].includes(c[4]), 'kind of ' + c[0] + ' on ' + c[1] + ': ' + c[4]);
  }
});
test('a limit is stated, never hidden: the code scanning rule is not claimed in a merge queue group, and a throwaway witness is not claimed for a real branch', () => {
  const r = rows();
  const cs = r.filter((c) => c[0] === 'code scanning blocks a deliberate alert');
  assert.ok(cs.length > 0 && cs.every((c) => c[4] !== 'demonstrated' || !/queue/i.test(c[2])), 'no claim of the queue');
  const throwaway = r.filter((c) => /throwaway/i.test(c[2]));
  for (const c of throwaway) assert.notEqual(c[4], 'demonstrated', 'a throwaway witness does not demonstrate the real branch: ' + c[0]);
  assert.ok(readFileSync(file, 'utf8').includes('equivalence'), 'the list ties the new CodeQL contexts to their equivalence');
});
