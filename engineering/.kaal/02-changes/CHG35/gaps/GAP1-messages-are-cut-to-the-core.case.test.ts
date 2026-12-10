/*---
id: TC612
guid: 3f0d0106-7602-46ea-8e68-6634a0d32766
verifies: [035e51a7-78cc-42cf-8ee2-6ca968b845d5]
---*/
// Change Case of CHG35: it dies with the Change. The standard states the rule. No existing workflow is swept.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const standard = readFileSync(new URL('standard.md', dir), 'utf8');
test('GAP1: the standard states the short-message rule', () => {
  assert.match(standard, /one line, verdict first, reasons in brackets/i);
  assert.match(standard, /never inside a `run:` block/i);
  assert.match(standard, /touch(ed|es|ing)? a workflow.*checked against (this|the) rule/is);
});
