/*---
id: TC638
guid: 587411d2-4297-4137-9910-8c233821f53c
verifies: [69808dd1-9190-4e27-a2d2-6651e5e80e94]
---*/
// Change Test Case of CHG47: it dies with the Change. It reads the workflow standard as data.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// CHG46 moves the standard; this Case follows it: the new home when it exists, else the old one.
const home = new URL('../../../../13-source/github/workflows/standard.md', import.meta.url);
const std = readFileSync(existsSync(home) ? home : new URL('../../../wiring/workflows/standard.md', import.meta.url), 'utf8');
const item11 = std.split('\n').find((l) => /^11\. /.test(l)) ?? '';

test('GAP1: the standard has an item 11 about lanes', () => {
  assert.ok(item11, 'item 11 exists');
});

test('GAP1: the three lanes, sourced from unpublished development and the npm dist-tags', () => {
  for (const lane of ['proto', 'next', 'latest']) assert.match(item11, new RegExp('verify <cap> \\(' + lane + '\\)'), 'lane ' + lane);
  assert.match(item11, /unpublished/, 'proto is unpublished development');
  assert.match(item11, /dist-tag/, 'next and latest come from dist-tags');
  assert.match(item11, /advisory/, 'a non-binding lane is advisory');
});

test('GAP1: two lanes first, next introduced after the stable baseline', () => {
  assert.match(item11, /two lanes/i, 'starts with two lanes');
  assert.match(item11, /packages\//, 'proto is development in packages/');
  assert.match(item11, /`next`[^.]*(introduced|after)[^.]*(0\.0\.1|stable baseline)/, 'next comes after the stable baseline');
});

test('GAP1: binding is independent of the lane model; an unavailable lane is never omitted', () => {
  assert.match(item11, /binding[^.]*independent/i, 'binding is independent');
  assert.match(item11, /default[^.]*`proto`[^.]*(until|operational)/i, 'proto is the default binding until latest is operational');
  assert.doesNotMatch(item11, /only by[^.]*`latest`/, 'latest-only is not an invariant of the model');
  assert.match(item11, /never omitted/, 'never omitted');
  assert.match(item11, /lane[^.]*(verifier|version performing)[^.]*not[^.]*scope|not[^.]*scope[^.]*lane/i, 'a lane names the verifier and does not determine the verification scope');
});

test('GAP1: flags are repository variables, off lanes are skipped, no WIRE to flip', () => {
  assert.match(item11, /KAAL_<CAP>_LANES/);
  assert.match(item11, /skipped/);
  assert.match(item11, /no WIRE/);
});

test('GAP1: a lane the summary depends on that is disabled is never PASS', () => {
  assert.match(item11, /never PASS/, 'never PASS');
});

test("GAP1: Engineering's own rows are its proto, and adoption is one WIRE per Change", () => {
  assert.match(item11, /Engineering[^.]*`proto`/);
  assert.match(item11, /one WIRE per Change/);
});
