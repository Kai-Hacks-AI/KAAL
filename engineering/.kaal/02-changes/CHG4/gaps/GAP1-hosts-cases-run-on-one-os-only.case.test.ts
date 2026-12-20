/*---
id: TC9
guid: 71feeac2-5b7e-4e00-ad5c-d19c83129b63
verifies: [d8e3c8c6-d895-48b1-9cfe-63840a4f4ab8]
---*/
// Change Case of CHG4: it dies with the Change. It reads the workflow sources of Engineering's wiring and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);
const PREFIX = 'KAAL tests';
const names = (text: string) => [...text.matchAll(/^\s*name:\s*["']?([^"'\n]+?)["']?\s*$/gm)].map((m) => m[1]);

test('GAP1: one workflow source verifies kaal-hosts on Linux, Windows and macOS as one named check each, and keeps the reports', () => {
  const found = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))
    .map((f) => ({ f, text: readFileSync(new URL(f, dir), 'utf8') }))
    .filter(({ text }) => /kaal-tests(\.mjs)?\s+verify\s+"?packages\/kaal-hosts/.test(text));
  assert.ok(found.length > 0, 'no workflow source runs `kaal-tests verify` on packages/kaal-hosts');
  for (const { f, text } of found) {
    assert.match(text, /^on:[\s\S]*?\bpull_request\b/m, `${f} does not run on pull_request`);
    for (const os of ['ubuntu-latest', 'windows-latest', 'macos-latest']) assert.match(text, new RegExp(os), `${f} has no ${os} runner`);
    assert.match(text, /runs-on:\s*\$\{\{\s*matrix\.[\w.]+\s*\}\}/, `${f} does not take its runner from the matrix`);
    const head = text.split(/^\s*steps:/m)[0];
    const checkNames = names(head);
    assert.ok(checkNames.length > 0 && checkNames.every((n) => n.startsWith(PREFIX)), `${f} has a name without the "${PREFIX}" prefix: ${checkNames.join(' | ')}`);
    assert.ok(checkNames.some((n) => /matrix\./.test(n)), `${f} gives every operating system the same check name`);
    assert.match(text, /actions\/upload-artifact@/, `${f} keeps no Observer report`);
    // Each operating system's job judges its own report with the gate of CHG3, so a RED, UNKNOWN or empty report fails that OS's check.
    assert.match(text, /engineering\/\.kaal\/ci\/tests-gate\.mjs/, `${f} does not gate on the Observer report`);
    assert.ok(text.indexOf('tests-gate.mjs') > text.search(/kaal-tests(\.mjs)?\s+verify/), `${f} gates before it has a report`);
    assert.match(text, /permissions:\s*\n\s+contents:\s*read\b/, `${f} asks for more than contents: read`);
    assert.ok(!/pull_request_target/.test(text), `${f} uses pull_request_target`);
  }
});
