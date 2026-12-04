/*---
id: TC9
guid: 072c1049-5c66-4473-b678-25d19bc7ff4d
verifies: [a445ccbb-f04a-472c-bbcd-2af7bf0d1af0]
---*/
// Change Case of C1: it tests the delta and dies with the Change. RED while any target Case for the gap's targets is RED or a target has no Case.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { openGap } from './gap-evidence.ts';

test('G2: the gap is closed', () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G2-no-arms-or-scrubbed-environment.md')), []);
});
