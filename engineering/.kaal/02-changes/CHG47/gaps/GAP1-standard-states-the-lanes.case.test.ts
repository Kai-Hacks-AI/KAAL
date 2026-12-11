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

test('GAP1: binding is a separate policy, default latest, feeding the summary', () => {
  assert.match(item11, /KAAL_<CAP>_BINDING/, 'the binding variable');
  assert.match(item11, /`verify <cap>`[^.]*binding lanes/, 'the summary is fed by binding lanes');
  assert.match(item11, /unset[^.]*`latest`/, 'default binding is latest');
  assert.doesNotMatch(item11, /only by[^.]*`latest`/, 'latest-only is not an invariant of the model');
});

test('GAP1: an unavailable or off lane is shown, never omitted, never PASS', () => {
  assert.match(item11, /never omitted/, 'never omitted');
  assert.match(item11, /binding lane[^.]*UNKNOWN|UNKNOWN[^.]*binding lane/, 'a missing binding lane is UNKNOWN');
});

test('GAP1: flags are repository variables, off lanes are skipped, no WIRE to flip', () => {
  assert.match(item11, /KAAL_<CAP>_LANES/);
  assert.match(item11, /skipped/);
  assert.match(item11, /no WIRE/);
});

test('GAP1: a disabled binding lane makes the summary UNKNOWN, never PASS', () => {
  assert.match(item11, /never PASS/, 'never PASS');
});

test("GAP1: Engineering's own rows are its proto, and adoption is one WIRE per Change", () => {
  assert.match(item11, /Engineering[^.]*`proto`/);
  assert.match(item11, /one WIRE per Change/);
});
