/*---
id: TC45
guid: a275a117-b48a-4551-a536-a14107f9e9e0
verifies: [4affefff-4a5c-4977-9bfc-fa5d9bfd4ab7]
---*/
// Change Case of CHG26: it dies with the Change. It reads the workflow sources only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const hosts = readFileSync(new URL('kaal-hosts.yml', dir), 'utf8');

test('GAP1: the OS rows have fixed names, not a matrix name', () => {
  for (const os of ['Linux', 'Windows', 'macOS']) assert.match(hosts, new RegExp('name: verify OS \\(' + os + '\\)$', 'm'), 'verify OS (' + os + ') is a fixed name');
  assert.doesNotMatch(hosts, /name:[^\n]*\$\{\{ *matrix\./, 'no row name is taken from a matrix');
});

test('GAP1: kaal-engineering.yml, once on main, has fixed names too', () => {
  const f = new URL('kaal-engineering.yml', dir);
  if (!existsSync(f)) return; // The engineering part of the DO waits for the CHG22 promotion; until then this assertion has nothing to read.
  const e = readFileSync(f, 'utf8');
  assert.match(e, /name: check code \(GitHub Actions\)$/m);
  assert.match(e, /name: check code \(JS\/TS\)$/m);
  assert.doesNotMatch(e, /name:[^\n]*\$\{\{ *matrix\./);
});

test('GAP1: verify hosts rejects incomplete evidence, shown by running its own check, not by matching words', () => {
  // The evidence check is cut out of the workflow source and run on synthetic TAP summaries.
  const start = hosts.indexOf('for k in tests pass fail cancelled skipped todo');
  const end = hosts.indexOf('\n\n', start);
  assert.ok(start > 0 && end > start, 'the evidence check is found in verify hosts');
  const block = hosts.slice(start, end).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
  const dir2 = mkdtempSync(join(tmpdir(), 'chg26-'));
  const good = ['tests 5', 'suites 0', 'pass 5', 'fail 0', 'cancelled 0', 'skipped 0', 'todo 0'];
  const run = (lines) => {
    writeFileSync(join(dir2, 'test.out'), lines.map((l) => '# ' + l).join('\n') + (lines.length ? '\n' : ''));
    return spawnSync('bash', ['-e', '-c', block], { env: { ...process.env, RUNNER_TEMP: dir2 }, encoding: 'utf8' }).status;
  };
  const without = (k) => good.filter((l) => !l.startsWith(k + ' '));
  const set = (k, v) => good.map((l) => (l.startsWith(k + ' ') ? k + ' ' + v : l));
  assert.equal(run(good), 0, 'a complete passing summary is accepted');
  assert.notEqual(run([]), 0, 'a missing summary is rejected');
  assert.notEqual(run(without('tests')), 0, 'a summary line missing is rejected');
  assert.notEqual(run(set('tests', 0).map((l) => (l.startsWith('pass ') ? 'pass 0' : l))), 0, 'zero tests is rejected');
  assert.notEqual(run(set('fail', 1)), 0, 'a failed test is rejected');
  assert.notEqual(run(set('cancelled', 1)), 0, 'a cancelled test is rejected');
  assert.notEqual(run(set('skipped', 1)), 0, 'a skipped test is rejected');
  assert.notEqual(run(set('todo', 1)), 0, 'a TODO test is rejected');
  assert.notEqual(run(set('pass', 4)), 0, 'counts that do not add up are rejected');
});

// Transitional, a ratchet: a workflow on main that predates the standard is listed with the Change whose DO brings it to it. The DO removes its line; nothing may be added.
const until = { 'kaal-guides.yml': 'CHG23', 'kaal-tests.yml': 'the KAAL tests workflow Change' };
const all = readdirSync(dir).filter((f) => /^kaal-.*\.yml$/.test(f) && !(f in until));

test('GAP1: the standard holds for every KAAL workflow on main, not for hosts alone', () => {
  assert.ok(all.includes('kaal-hosts.yml'), 'the workflows are listed');
  for (const f of all) {
    const w = readFileSync(new URL(f, dir), 'utf8');
    assert.match(w, /decision=/, f + ': the identify job outputs its decision as data');
    for (const k of ['"changed"', '"files"', '"rows"']) assert.ok(w.includes(k), f + ': the decision carries ' + k);
    assert.match(w, /result=/, f + ': the rows output their result as data');
    for (const k of ['"outcome"', '"counts"', '"failed"', '"artifact"']) assert.ok(w.includes(k), f + ': the result carries ' + k);
    for (const o of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.ok(w.includes(o), f + ': the outcome can say ' + o);
    assert.match(w, /GITHUB_STEP_SUMMARY/, f + ': a job summary shows it to a person');
    assert.doesNotMatch(w, /name:[^\n]*\$\{\{ *matrix\.(?!skill|consumer|name_dynamic)/, f + ': a row that may be required has no matrix name');
  }
});
