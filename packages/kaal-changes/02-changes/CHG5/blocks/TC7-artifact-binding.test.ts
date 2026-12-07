/*---
id: TC7
guid: c9587a97-1a2e-46fa-87f5-12ba5a68a690
verifies: [0f1e2a26-920e-4228-b2b3-279878f86632, 7077f976-f116-406e-8cf9-19356936f08d]
---*/
// Change Case of CHG5: BLK2 and BLK3 need evidence of the exact artifact. The adapter must pass a report only when both the
// source revision and the artifact digest match; a wrong, missing or absent digest is UNKNOWN (skip), never GREEN.
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const guid = '857d4115-86f7-4798-b695-bb98efea6b7a';
const dir = mkdtempSync(join(tmpdir(), 'chg5-'));

function run(subject: Record<string, string> | undefined, env: { revision?: string; digest?: string }): 'GREEN' | 'UNKNOWN' {
  const path = join(dir, 'r.json');
  writeFileSync(path, JSON.stringify({ schema: 'kaal-tests/observer@1', complete: true, execution: { [guid]: 'succeeded' }, cases: { [guid]: 'GREEN' }, ...(subject ? { subject } : {}) }));
  process.env.X_REPORT = path;
  if (env.revision) process.env.CHANGES_CHG5_SOURCE_REVISION = env.revision; else delete process.env.CHANGES_CHG5_SOURCE_REVISION;
  if (env.digest) process.env.CHANGES_CHG5_ARTIFACT_DIGEST = env.digest; else delete process.env.CHANGES_CHG5_ARTIFACT_DIGEST;
  let skipped = false;
  try { observedGreen({ skip: () => { skipped = true; } }, guid, 'X_REPORT', { artifact: true }); } catch { return 'UNKNOWN'; }
  return skipped ? 'UNKNOWN' : 'GREEN';
}

test('exact revision and digest pass', () => assert.equal(run({ revision: 'r1', artifact: 'd1' }, { revision: 'r1', digest: 'd1' }), 'GREEN'));
test('a wrong digest is UNKNOWN', () => assert.equal(run({ revision: 'r1', artifact: 'dX' }, { revision: 'r1', digest: 'd1' }), 'UNKNOWN'));
test('a report without a digest is UNKNOWN', () => assert.equal(run({ revision: 'r1' }, { revision: 'r1', digest: 'd1' }), 'UNKNOWN'));
test('no supplied digest is UNKNOWN', () => assert.equal(run({ revision: 'r1', artifact: 'd1' }, { revision: 'r1' }), 'UNKNOWN'));
test('a wrong revision is UNKNOWN', () => assert.equal(run({ revision: 'rX', artifact: 'd1' }, { revision: 'r1', digest: 'd1' }), 'UNKNOWN'));
test('no subject is UNKNOWN', () => assert.equal(run(undefined, { revision: 'r1', digest: 'd1' }), 'UNKNOWN'));
