/*---
id: TC6
guid: cdf18aee-91bc-4e78-912a-9e8bc3660497
verifies: [79b0e8df-0e5a-40ce-91c9-ec4df47624c4]
---*/
// Change Case of CHG3: it dies with the Change. It runs the gate's public command on its own fixtures and reads exit code and output only.
// The gate: node tests-gate.mjs <affected-file> <reports-dir>. <affected-file> lists one package name per line; <reports-dir> holds <package>.json, a kaal-tests/observer@1 report.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const gate = new URL('../../../ci/tests-gate.mjs', import.meta.url);
type Rep = { cases: Record<string, string>; execution: Record<string, string>; complete: boolean };
const rep = (cases: Record<string, string>, execution: Record<string, string>, complete = true): Rep => ({ schema: 'kaal-tests/observer@1', cases, execution, complete } as Rep);
const good = rep({ a: 'GREEN', b: 'GREEN' }, { a: 'succeeded', b: 'succeeded' });

function run(affected: string[], reports: Record<string, Rep>) {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-gate-'));
  try {
    writeFileSync(join(dir, 'affected.txt'), affected.join('\n') + '\n');
    for (const [name, r] of Object.entries(reports)) writeFileSync(join(dir, `${name}.json`), JSON.stringify(r));
    return spawnSync(process.execPath, [gate.pathname, join(dir, 'affected.txt'), dir], { encoding: 'utf8' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('GAP1: the gate is green only for a complete, non-empty, all-GREEN, all-succeeded report of every affected package', () => {
  assert.equal(run(['kaal-hosts', 'kaal-tests'], { 'kaal-hosts': good, 'kaal-tests': good }).status, 0, 'a complete all-GREEN report for every affected package passes');
  const bad: [string, string[], Record<string, Rep>][] = [
    ['a RED outcome', ['kaal-hosts'], { 'kaal-hosts': rep({ a: 'RED' }, { a: 'succeeded' }) }],
    ['an UNKNOWN outcome', ['kaal-hosts'], { 'kaal-hosts': rep({ a: 'UNKNOWN' }, { a: 'succeeded' }) }],
    ['an empty report', ['kaal-hosts'], { 'kaal-hosts': rep({}, {}, false) }],
    ['an empty but complete report', ['kaal-hosts'], { 'kaal-hosts': rep({}, {}, true) }],
    ['an incomplete report', ['kaal-hosts'], { 'kaal-hosts': rep({ a: 'GREEN' }, { a: 'succeeded' }, false) }],
    ['a failed execution', ['kaal-hosts'], { 'kaal-hosts': rep({ a: 'GREEN' }, { a: 'failed' }) }],
    ['an affected package without a report', ['kaal-hosts', 'kaal-tests'], { 'kaal-hosts': good }],
  ];
  for (const [what, affected, reports] of bad) assert.notEqual(run(affected, reports).status, 0, `${what} must not pass`);
});
