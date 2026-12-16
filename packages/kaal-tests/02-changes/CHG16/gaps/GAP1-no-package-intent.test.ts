/*---
id: TC719
guid: 2f99f056-e2b0-49e0-a3fc-1c517b2af495
verifies: [45f2da90-8e5a-44f3-ace3-614cc9b27949]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG16. It tests the delta and neither runs nor reads another Case.
// Pass criterion: 10-intent/intent.md exists beside the package, with an intent id and guid.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '../../..');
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

test('GAP1: the package intent is stated at the package root', () => { intentOk(); });
