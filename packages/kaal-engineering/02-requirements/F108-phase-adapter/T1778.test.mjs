// Case engineering/T1778 tests: engineering/F108 (T7011 of change/C270, moved here by its rule F93)
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { entry } from './fixture.mjs';
export const id = 'engineering/T1778';
export const tests = ['engineering/F108'];
export const title = 'the entry of place Refactor runs its judge through the controls library in detective mode, reads its flag from the flags file only, and answers UNKNOWN on an unreadable fact';
const run1 = (file, env = {}) => spawnSync(process.execPath, [entry('run-place-refactor.mjs'), file], { encoding: 'utf8', env: { ...process.env, ...env } });
export function run() {
  const dir = mkdtempSync(join(tmpdir(), 'f108-'));
  const facts = join(dir, 'facts.json');
  writeFileSync(facts, JSON.stringify({ station: 'Wiring', changes: [{ id: 'change/C5', refactor: true }] }));
  const out = run1(facts);
  assert.equal(out.status, 0, 'it blocked: it is detective, a finding is reported and never blocks');
  const answer = JSON.parse(out.stdout);
  assert.equal(answer.verdict, 'REPORT');
  assert.deepEqual(answer.findings.map((f) => f.kind), ['out-of-place']);
  const broken = join(dir, 'broken.json');
  writeFileSync(broken, '{ not json');
  assert.equal(JSON.parse(run1(broken).stdout).verdict, 'UNKNOWN', 'an unreadable fact passed');
  const flags = join(dir, 'flags.json');
  writeFileSync(flags, JSON.stringify({ schema: 'kaal-controls/flags@1', flags: [{ control: 'change/CTL9', place: 'Wiring', name: 'KAAL_CHANGE_PLACE_REFACTOR', value: 'preventing' }] }));
  assert.notEqual(run1(facts, { KAAL_FLAGS: flags, KAAL_STATION: 'Wiring' }).status, 0, 'the flag read from the flags file did not engage the mode');
  assert.equal(run1(facts, { KAAL_CHANGE_PLACE_REFACTOR: 'on' }).status, 0, 'a variable engaged the mode; the flag comes from the flags file');
}
