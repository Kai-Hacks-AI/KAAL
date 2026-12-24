/*---
id: TC791
guid: 6dbd3a2d-e2f1-438f-a252-1a8bac88775d
verifies: [dbbd6ff9-5b2b-4e83-9743-a2bf9e5b6642]
---*/
// Change Test Case of CHG79: it dies with the Change. It reads the real controls README.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const readme = readFileSync(new URL('../../../../controls/README.md', import.meta.url), 'utf8');
const section = readme.split(/^### .*\(`one-promotion`\)$/m)[1]?.split(/^## /m)[0] ?? '';
const heading = readme.match(/^### .*\(`one-promotion`\)$/m)?.[0] ?? '';

test('GAP1: the one-promotion control exists with its id and shape', () => {
  assert.ok(section.length > 0, 'the one-promotion section is absent');
  for (const label of ['**I1.**', '**F1** [I1].', '**A1** [F1].', 'Mechanism level']) assert.ok(section.includes(label), `${label} is missing`);
});
test('GAP1: it no longer states the blanket one-at-a-time restriction', () => {
  assert.doesNotMatch(heading, /One promotion at a time/i, 'the heading still says one at a time');
  assert.doesNotMatch(section, /one pair at a time/i);
  assert.doesNotMatch(section, /at most one promotion pair/i);
});
test('GAP1: it states the decided rule', () => {
  assert.match(section, /in parallel/);
  assert.match(section, /sequenced/);
  assert.match(section, /independent/i);
});
