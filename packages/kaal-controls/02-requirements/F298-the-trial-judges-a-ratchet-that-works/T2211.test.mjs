// Case controls/T2211 tests: controls/F298
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const rehearsals = join(repo, 'packages/kaal-controls/02-learnings/rehearsals');
export const id = 'controls/T2211';
export const tests = ['controls/F298'];
export const title = 'the records of the three agents carry applied for each P4 run and the Skill passes the P4 bar';
const field = (text, name) => (text.match(new RegExp(`^${name}:\\s*(.*)$`, 'm')) || [])[1] || '';
export async function run() {
  assert.ok(existsSync(rehearsals), '02-learnings/rehearsals is absent: the trial has not been run');
  const records = readdirSync(rehearsals, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(rehearsals, d.name, `${d.name}.md`)).filter(existsSync).map((p) => ({ p, text: readFileSync(p, 'utf8') })).filter((r) => /ratchet/i.test(field(r.text, 'question')));
  for (const agent of ['claude', 'codex', 'antigravity']) {
    const mine = records.filter((r) => field(r.text, 'harness').toLowerCase().includes(agent));
    assert.equal(mine.length, 1, `${agent}: expected one record of the trial, found ${mine.length}`);
    const m = /- role: scores\n\s+path: (\S+)/.exec(mine[0].text);
    assert.ok(m, `${agent}: the record has no scores`);
    const runs = JSON.parse(readFileSync(join(dirname(mine[0].p), m[1]), 'utf8')).runs.filter((x) => x.prompt === 'P4');
    for (const x of runs) assert.equal(typeof x.applied, 'boolean', `${agent}: a P4 run does not record applied`);
    const n = (a) => runs.filter((x) => x.arm === a && x.applied).length;
    assert.equal(runs.filter((x) => x.arm === 'skill').length >= 3 && runs.filter((x) => x.arm === 'blank').length >= 3, true, `${agent}: fewer than three P4 runs in an arm`);
    assert.ok(n('skill') >= 2, `${agent}: fewer than two skill runs applied`);
    assert.ok(n('skill') >= n('blank'), `${agent}: the skill arm applied fewer runs than the blank arm`);
  }
}
