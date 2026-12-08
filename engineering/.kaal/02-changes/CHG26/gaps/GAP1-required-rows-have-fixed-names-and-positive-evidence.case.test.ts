/*---
id: TC45
guid: a275a117-b48a-4551-a536-a14107f9e9e0
verifies: [4affefff-4a5c-4977-9bfc-fa5d9bfd4ab7]
---*/
// Change Case of CHG26: it dies with the Change. It reads the workflow sources only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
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

test('GAP1: verify hosts requires positive, complete evidence from the source test', () => {
  for (const k of ['tests', 'pass', 'fail', 'cancelled', 'skipped', 'todo']) assert.ok(hosts.includes(k), 'the summary line ' + k + ' is read');
  assert.match(hosts, /no test ran|empty run/i, 'an empty run is not a pass');
  assert.match(hosts, /incomplete evidence|summary has no/i, 'a missing summary line is not a pass');
  assert.match(hosts, /-lt 1/, 'at least one test must have run');
  assert.match(hosts, /-ne "\$n_tests"/, 'every test must have passed');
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
