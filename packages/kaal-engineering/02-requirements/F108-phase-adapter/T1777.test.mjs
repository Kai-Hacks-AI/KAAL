// Case engineering/T1777 tests: engineering/F108 (T7008 of change/C270, moved here by its rule F93)
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { adding, implementing, entry } from './fixture.mjs';
export const id = 'engineering/T1777';
export const tests = ['engineering/F108'];
export const title = 'each of the six commit entries runs its judge through the controls library in detective mode, reads its flag from the flags file only, and answers UNKNOWN on an unreadable fact';
const ENTRIES = { 'limit-plan': adding(['T8', 'T9']), 'observe-plan-red': adding(['T8']), 'hold-plan-verdicts': adding(['T8']), 'limit-do-turn': implementing({ T1: 'RED', T2: 'RED' }, { T1: 'GREEN', T2: 'GREEN' }), 'hold-do-green': implementing({ T1: 'GREEN' }, { T1: 'RED' }), 'freeze-do-cases': implementing({ T1: 'RED' }, { T1: 'GREEN', T2: 'RED' }) };
// observe-plan-red is given a Case that is GREEN where it must be RED.
const BAD = { ...ENTRIES, 'observe-plan-red': { ...adding(['T8']), after: { cases: { T1: { verdict: 'GREEN', digest: 'd:T1' }, T8: { verdict: 'GREEN', digest: 'd:T8' } } } }, 'hold-plan-verdicts': { ...adding(['T8']), after: { cases: { T1: { verdict: 'RED', digest: 'd:T1' }, T8: { verdict: 'RED', digest: 'd:T8' } } } } };
const run1 = (name, file, env = {}) => spawnSync(process.execPath, [entry('run-' + name + '.mjs'), file], { encoding: 'utf8', env: { ...process.env, ...env } });
export function run() {
  const dir = mkdtempSync(join(tmpdir(), 'f108-'));
  for (const [name, bad] of Object.entries(BAD)) {
    const facts = join(dir, name + '.json');
    writeFileSync(facts, JSON.stringify(name === 'freeze-do-cases' ? { phase: 'DO', commits: [bad] } : { commits: [bad] }));
    const out = run1(name, facts);
    assert.equal(out.status, 0, name + ' blocked: it is detective, a finding is reported and never blocks');
    const answer = JSON.parse(out.stdout);
    assert.equal(answer.verdict, 'REPORT', name + ' did not report its finding');
    assert.ok(answer.findings.length > 0, name + ' reported nothing');
    const broken = join(dir, name + '-broken.json');
    writeFileSync(broken, '{ not json');
    assert.equal(JSON.parse(run1(name, broken).stdout).verdict, 'UNKNOWN', name + ' passed on an unreadable fact');
  }
  const flags = join(dir, 'flags.json');
  writeFileSync(flags, JSON.stringify({ schema: 'kaal-controls/flags@1', flags: [{ control: 'change/CTL3', place: 'Collecting', name: 'KAAL_CHANGE_LIMIT_PLAN', value: 'preventing' }] }));
  const facts = join(dir, 'limit-plan.json');
  const engaged = run1('limit-plan', facts, { KAAL_FLAGS: flags, KAAL_STATION: 'Collecting' });
  assert.notEqual(engaged.status, 0, 'the flag read from the flags file did not engage the mode');
  const viaVariable = run1('limit-plan', facts, { KAAL_CHANGE_LIMIT_PLAN: 'on' });
  assert.equal(viaVariable.status, 0, 'a variable engaged the mode; the flag comes from the flags file');
}
