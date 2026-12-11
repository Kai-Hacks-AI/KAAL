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

test('GAP1: the three lanes and the one required summary fed only by latest', () => {
  for (const lane of ['proto', 'next', 'latest']) assert.match(item11, new RegExp('verify <cap> \\(' + lane + '\\)'), 'lane ' + lane);
  assert.match(item11, /`verify <cap>`[^.]*only by[^.]*`latest`/, 'the summary is fed only by latest');
  assert.match(item11, /advisory/, 'proto and next are advisory');
});

test('GAP1: flags are repository variables, off lanes are skipped, no WIRE to flip', () => {
  assert.match(item11, /KAAL_<CAP>_LANES/);
  assert.match(item11, /skipped/);
  assert.match(item11, /no WIRE/);
});

test('GAP1: a disabled latest lane makes the summary UNKNOWN, never PASS', () => {
  assert.match(item11, /UNKNOWN[^.]*latest[^.]*disabled|latest[^.]*disabled[^.]*UNKNOWN/, 'a disabled latest is UNKNOWN');
  assert.match(item11, /never PASS/, 'never PASS');
});

test("GAP1: Engineering's own rows are outside the lanes, and adoption is one WIRE per Change", () => {
  assert.match(item11, /Engineering[^.]*outside the lanes/);
  assert.match(item11, /one WIRE per Change/);
});
