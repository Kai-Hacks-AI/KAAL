/*---
id: T-G2
guid: 857d4115-86f7-4798-b695-bb98efea6b7a
verifies: [635b40e1-2aec-48f0-bea4-dd9c193d64fd]
---*/
// Change Case of C1: it verifies the delta of G2 directly and dies with the Change. It executes no Case and reads no target Case outcome; the delta is read from the package and its independent evidence (see delta.ts). GREEN closes the gap, RED keeps it open, UNKNOWN is skipped.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { g2Delta, type ConsumerRun } from './delta.ts';

const pkg = join(import.meta.dirname, '..', '..', '..');
// The consumer's Observer report of the installed package running its shipped dist Cases (a path in KAAL_CONSUMER_RUN), if any, and the digest of the artifact under evaluation (KAAL_ARTIFACT_DIGEST) it must carry.
const file = process.env.KAAL_CONSUMER_RUN;
const run: ConsumerRun | undefined = file ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
const { outcome, reasons } = g2Delta(pkg, run, process.env.KAAL_ARTIFACT_DIGEST);

test('G2: the gap is closed', { skip: outcome === 'UNKNOWN' ? `UNKNOWN: ${reasons.join('; ')}` : false }, () => {
  assert.equal(outcome, 'GREEN', reasons.join('; '));
});
