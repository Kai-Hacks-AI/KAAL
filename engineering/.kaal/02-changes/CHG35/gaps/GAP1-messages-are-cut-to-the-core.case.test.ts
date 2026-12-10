/*---
id: TC612
guid: 3f0d0106-7602-46ea-8e68-6634a0d32766
verifies: [035e51a7-78cc-42cf-8ee2-6ca968b845d5]
---*/
// Change Case of CHG35: it dies with the Change. The standard states the rule; workflows that have moved carry no comment in a run block.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const standard = readFileSync(new URL('standard.md', dir), 'utf8');
// Workflows that have moved to the rule, each by its own DO. Starts empty on purpose: adding a name here is part of that workflow's DO.
const moved: string[] = [];

test('GAP1: the standard states the short-message rule', () => {
  assert.match(standard, /one line, verdict first, reasons in brackets/i);
});

test('GAP1: a moved workflow carries no comment line inside a run block', () => {
  for (const name of moved) {
    const lines = readFileSync(new URL(name, dir), 'utf8').split('\n');
    let indent = -1;
    for (const line of lines) {
      const ind = line.length - line.trimStart().length;
      if (/^\s*run:\s*[|>][-+]?\s*$/.test(line)) { indent = ind; continue; }
      if (indent >= 0 && line.trim() !== '' && ind <= indent) indent = -1;
      if (indent >= 0) assert.ok(!line.trimStart().startsWith('#'), name + ' prints a comment: ' + line.trim().slice(0, 60));
    }
  }
});
