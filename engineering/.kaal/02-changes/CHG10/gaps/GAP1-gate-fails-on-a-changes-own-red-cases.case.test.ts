/*---
id: TC23
guid: 95b3d1dd-5798-4430-8181-4ed5062d1509
verifies: [8f7b5212-9e6f-4ce6-adbc-3b318c2aea1d]
---*/
// Change Case of CHG10: it dies with the Change. It runs the gate's public command on its own fixtures and reads exit code and output only.
// The command: node tests-gate.mjs <affected-file> <reports-dir> [--planned <rule.json>].
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cmd = new URL('../../../ci/tests-gate.mjs', import.meta.url);
const report = (cases: Record<string, string>, exec: Record<string, string> = {}, complete = true) => JSON.stringify({ schema: 'kaal-tests/observer@1', cases, execution: Object.fromEntries(Object.keys(cases).map((g) => [g, exec[g] ?? 'succeeded'])), complete });

function run(rep: string | null, planned?: string[]) {
  const d = mkdtempSync(join(tmpdir(), 'kaal-gate-'));
  try {
    writeFileSync(join(d, 'affected.txt'), 'pkg\n');
    if (rep !== null) writeFileSync(join(d, 'pkg.json'), rep);
    const args = [cmd.pathname, join(d, 'affected.txt'), d];
    if (planned) { writeFileSync(join(d, 'rule.json'), JSON.stringify({ planned })); args.push('--planned', join(d, 'rule.json')); }
    return spawnSync(process.execPath, args, { encoding: 'utf8' });
  } finally { rmSync(d, { recursive: true, force: true }); }
}

test('GAP1: a declared, executed RED is reported debt; everything else still gates', () => {
  const r = run(report({ a: 'GREEN', b: 'RED' }), ['b']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout + r.stderr, /debt/i, 'the debt is shown, not hidden');
  assert.match(r.stdout + r.stderr, /\bb\b/, 'the debt names the Case');
  assert.notEqual(run(report({ a: 'GREEN', b: 'RED' }), []).status, 0, 'an unplanned RED gates');
  assert.notEqual(run(report({ a: 'GREEN', b: 'RED', c: 'RED' }), ['b']).status, 0, 'a RED that is not in the list gates');
  assert.notEqual(run(report({ a: 'GREEN', b: 'UNKNOWN' }), ['b']).status, 0, 'UNKNOWN is never allowed, planned or not');
  assert.notEqual(run(report({ b: 'RED' }, { b: 'failed' }), ['b']).status, 0, 'a RED that did not execute is not debt');
  assert.notEqual(run(report({ b: 'RED' }, {}, false), ['b']).status, 0, 'an incomplete report gates');
  assert.notEqual(run(null, ['b']).status, 0, 'a missing report gates');
  assert.notEqual(run(report({ a: 'GREEN', b: 'RED' })).status, 0, 'without a rule the gate is unchanged');
  const paid = run(report({ a: 'GREEN', b: 'GREEN' }), ['b']);
  assert.equal(paid.status, 0, 'a planned Case observed GREEN is repayment and passes');
  assert.match(paid.stdout + paid.stderr, /repaid/i, 'the repayment is shown');
  assert.notEqual(run(report({ a: 'GREEN' }), ['b']).status, 0, 'a planned Case absent from the report is UNKNOWN and gates');
});
