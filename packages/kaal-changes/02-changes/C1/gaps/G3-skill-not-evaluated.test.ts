/*---
id: T-G3
guid: 770aa8a3-b673-4f80-8df6-0bfe1ac955e8
verifies: [ad015fdf-2be2-4b16-ab5f-7c46ef964e02]
---*/
// Change Case of C1: it verifies the delta of G3 directly and dies with the Change. It executes no Case and reads no target Case outcome; the delta is read from the package and its independent evidence (see delta.ts). GREEN closes the gap, RED keeps it open, UNKNOWN is skipped.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { g3Delta, latestRehearsal } from './delta.ts';

const pkg = join(import.meta.dirname, '..', '..', '..');
const { outcome, reasons } = g3Delta(pkg, latestRehearsal(pkg), process.env.KAAL_ARTIFACT_DIGEST);

test('G3: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});
