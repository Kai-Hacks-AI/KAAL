// Case engineering/T2353 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const CONTROL = join(repo, 'engineering/14-operations/controls/platform-coverage.mjs');
export const id = 'engineering/T2353';
export const tests = ['engineering/F280'];
export const title = 'when a platform has no observation and an intact observation on another contains a RED Case, the overall verdict is UNKNOWN and names both the missing platform and the RED Case';
export async function run() {
  assert.ok(existsSync(CONTROL), 'engineering/14-operations/controls/platform-coverage.mjs does not exist');
  const { judgeCoverage } = await import(CONTROL);
  const doc = (observed) => ({ observed, evidence: { revision: 'r1', expectedRevision: 'r1', run: 'n1', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] } } });
  const r = judgeCoverage({ platforms: ['linux', 'macos', 'windows'], expected: ['x/T1', 'x/T2'], observations: { linux: doc({ 'x/T1': 'GREEN', 'x/T2': 'GREEN' }), windows: doc({ 'x/T1': 'RED', 'x/T2': 'GREEN' }) } });
  assert.equal(r.verdict, 'UNKNOWN', 'missing coverage is never hidden by a report');
  const text = JSON.stringify(r);
  assert.ok(text.includes('macos'), 'it names the missing platform');
  assert.ok(/RED/.test(text) && text.includes('x/T1') && text.includes('windows'), 'it names the observed RED Case and its platform');
  assert.ok((r.reasons ?? []).some((s) => /RED/.test(s) && /x\/T1/.test(s)), 'the reasons carry the RED, not only the platform listing');
}
