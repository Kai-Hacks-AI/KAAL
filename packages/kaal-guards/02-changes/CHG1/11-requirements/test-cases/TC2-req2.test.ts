/*---
id: TC2
guid: 70f4c7c2-674a-4662-9506-ed68d2987fad
verifies: [50a5b436-219f-4d81-8a61-219ebe339a91]
---*/
// Pass criterion: The failing guard's exit code and output appear unchanged, the report has no verdict field and the run exits non-zero.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

test('exit codes and output pass through', () => {
  const { status, report } = run({
    'ok/guards.json': declare('ok', exit(0)),
    'bad/guards.json': declare('bad', `node -e "console.error('boom');process.exit(7)"`),
  });
  assert.ok(report, 'a report is printed');
  const bad = report.guards.find((x: any) => x.name === 'bad');
  assert.equal(bad.exitCode, 7);
  assert.match(bad.stderr, /boom/);
  for (const key of ['verdict', 'passed', 'met']) assert.equal(key in report, false);
  assert.notEqual(status, 0);
});
