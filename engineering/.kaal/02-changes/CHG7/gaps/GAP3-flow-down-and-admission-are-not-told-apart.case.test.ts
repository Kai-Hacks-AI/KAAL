/*---
id: TC15
guid: f0fce03b-1eb7-4018-9464-3aeab5e6e15b
verifies: [f45c203d-2573-4768-8092-2622e7ea3b93]
---*/
// Change Case of CHG7: it dies with the Change. It reads the declared entry kinds and runs nothing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = new URL('../../../config/hotfixing-entries.json', import.meta.url);

test('GAP3: hotfixing declares a hotfix admission and a flow-down of main as two entry kinds with distinct content tests', () => {
  const e = JSON.parse(readFileSync(src, 'utf8'));
  const kinds: Record<string, { needsDefect: boolean; contentTest: string }> = Object.fromEntries(e.kinds.map((k: { kind: string }) => [k.kind, k]));
  assert.deepEqual(Object.keys(kinds).sort(), ['flow-down', 'hotfix-admission']);
  assert.equal(kinds['hotfix-admission'].needsDefect, true);
  assert.equal(kinds['flow-down'].needsDefect, false, 'a flow-down of main names no Defect');
  assert.match(kinds['flow-down'].contentTest, /equals main/i, 'a flow-down is told by its content: every differing element equals the version on main');
  assert.notEqual(kinds['flow-down'].contentTest, kinds['hotfix-admission'].contentTest);
});
