/*---
id: TC4
guid: 2d35c7e7-7fd6-451a-8e9f-1df15e623f6a
verifies: [79b0e8df-0e5a-40ce-91c9-ec4df47624c4]
---*/
// Change Case of CHG3: it dies with the Change. It reads the workflow sources of Engineering's wiring and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);
const PREFIX = 'KAAL tests';
const names = (text: string) => [...text.matchAll(/^\s*name:\s*["']?([^"'\n]+?)["']?\s*$/gm)].map((m) => m[1]);

test('GAP1: a workflow runs kaal-tests verify on pull_request, and every name in it carries the KAAL tests prefix', () => {
  const runners = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))
    .map((f) => ({ f, text: readFileSync(new URL(f, dir), 'utf8') }))
    .filter(({ text }) => /kaal-tests(\.mjs)?\s+verify\s/.test(text));
  assert.ok(runners.length > 0, 'no workflow source runs `kaal-tests verify` on a package');
  for (const { f, text } of runners) {
    assert.match(text, /^on:[\s\S]*?\bpull_request\b/m, `${f} does not run on pull_request`);
    // `name:` entries of the workflow and its jobs; step names (indented under steps) are not check names
    const checkNames = names(text.split(/^\s*steps:/m)[0]);
    assert.ok(checkNames.length > 0 && checkNames.every((n) => n.startsWith(PREFIX)), `${f} has a name without the "${PREFIX}" prefix: ${checkNames.join(' | ')}`);
  }
});
