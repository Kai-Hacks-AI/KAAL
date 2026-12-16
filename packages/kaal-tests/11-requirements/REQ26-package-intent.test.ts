/*---
id: TC717
guid: d30631bb-f669-412d-9a4f-dd6e7605d3e0
verifies: [d7b60461-5ab4-4e10-a3e1-eb678b9095bc]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: the package has 10-intent/intent.md with an intent id and guid, and 10-intent is not shipped.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

const intentFile = join(pkg, '10-intent', 'intent.md');
function intentOk() {
  assert.ok(existsSync(intentFile), '10-intent/intent.md exists');
  const text = readFileSync(intentFile, 'utf8');
  assert.match(text, /^id: INT\d+$/m, 'an intent id');
  assert.match(text, /^guid: [0-9a-f-]{36}$/m, 'an intent guid');
  const files: string[] = manifest.files ?? [];
  assert.ok(!files.some((f) => f.replace(/\/$/, '') === '10-intent' || f.startsWith('10-intent/')), '10-intent is not shipped');
}

test('REQ26: the package states its intent, and it is not shipped', () => { intentOk(); });
