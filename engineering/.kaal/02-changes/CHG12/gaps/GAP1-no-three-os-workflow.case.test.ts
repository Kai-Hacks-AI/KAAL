/*---
id: TC29
guid: 18c984d4-28d2-4b67-866c-d384c77d45cc
verifies: [e72c721f-76db-496f-abc4-3d5b43ff644f]
---*/
// Change Case of CHG12: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = () => readFileSync(new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');

test('GAP1: an independent KAAL hosts workflow verifies the OS interface on Linux, Windows and macOS', () => {
  const y = src();
  assert.match(y, /^name:\s*KAAL hosts\s*$/m);
  assert.match(y, /name:\s*verify OS \(\$\{\{\s*matrix\.host\s*\}\}\)/);
  for (const os of ['Linux', 'Windows', 'macOS']) assert.match(y, new RegExp('host:\\s*' + os));
  assert.match(y, /kaal-tests[^\n]*verify[^\n]*packages\/kaal-hosts/);
  assert.doesNotMatch(y, /workflow_call|workflow_run|merge_group/, 'independent and not required');
  assert.match(y, /contents:\s*read/);
});
