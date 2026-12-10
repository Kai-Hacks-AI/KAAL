/*---
id: TC95
guid: 909e368d-f46b-4a51-bd8f-335a61c411d3
verifies: [1dbfdd6c-9f9f-4ba5-bd6f-2dc265df7bcc]
---*/
// Change Case of CHG26: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);

test('TC95 verifies GAP2: authenticity comes from npm\'s own verification, with no Sigstore code of its own', () => {
  const source = readFileSync(new URL('13-source/npmjs.ts', root), 'utf8');
  assert.match(source, /audit['", ]+signatures/, 'npm audit signatures is the verification');
  assert.match(source, /\bauthentic\b/, 'authentic is reported');
  assert.doesNotMatch(readFileSync(new URL('package.json', root), 'utf8'), /sigstore/i, 'no Sigstore dependency');
});
