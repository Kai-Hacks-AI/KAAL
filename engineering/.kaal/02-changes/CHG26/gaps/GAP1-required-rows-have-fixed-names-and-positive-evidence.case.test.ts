/*---
id: TC45
guid: a275a117-b48a-4551-a536-a14107f9e9e0
verifies: [4affefff-4a5c-4977-9bfc-fa5d9bfd4ab7]
---*/
// Change Case of CHG26: it dies with the Change. It reads the workflow sources only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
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

test('GAP1: every identify job reports its decision for people and for agents', () => {
  for (const f of ['kaal-hosts.yml', 'kaal-guides.yml', 'kaal-shares.yml', 'kaal-engineering.yml']) {
    const u = new URL(f, dir);
    if (!existsSync(u)) continue; // A workflow not yet on main is checked when its DO lands; the Case never reads one that is absent.
    const w = readFileSync(u, 'utf8');
    assert.match(w, /decision=/, f + ': the identify job outputs its decision as data');
    assert.match(w, /"changed"/, f + ': the decision says whether the package changed');
    assert.match(w, /"files"/, f + ': the decision lists the matched files');
    assert.match(w, /"rows"/, f + ': the decision lists each row with whether it runs and why');
    assert.match(w, /GITHUB_STEP_SUMMARY/, f + ': a job summary shows the decision to a person');
  }
  assert.ok(existsSync(new URL('kaal-hosts.yml', dir)), 'kaal-hosts.yml is read');
});

test('GAP1: every prepare and verify row reports its result for people and for agents', () => {
  const w = readFileSync(new URL('kaal-hosts.yml', dir), 'utf8');
  assert.match(w, /result=/, 'the rows output their result as data');
  for (const k of ['"outcome"', '"counts"', '"failed"', '"artifact"']) assert.ok(w.includes(k), 'the result carries ' + k);
  for (const o of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.ok(w.includes(o), 'the outcome can say ' + o);
  assert.ok((w.match(/GITHUB_STEP_SUMMARY/g) ?? []).length >= 5, 'every row writes a job summary');
});
