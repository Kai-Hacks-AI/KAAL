/*---
id: TC2
guid: 70f4c7c2-674a-4662-9506-ed68d2987fad
verifies: [50a5b436-219f-4d81-8a61-219ebe339a91]
---*/
// Pass criterion: The failing safeguard's exit code and output appear unchanged, JSON output is carried as found, there is no verdict field and the exit code is 1.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

test('exit codes and output pass through uninterpreted', () => {
  const { status, report } = run({
    'ok/guards.json': declare('ok', `node -e "console.log(JSON.stringify({exit:2,verdict:'UNKNOWN'}))"`),
    'bad/guards.json': declare('bad', `node -e "console.error('boom');process.exit(7)"`),
  });
  assert.ok(report, 'a report is printed');
  const bad = report.safeguards.find((x: any) => x.name === 'bad');
  assert.equal(bad.exitCode, 7);
  assert.match(bad.stderr, /boom/);
  const ok = report.safeguards.find((x: any) => x.name === 'ok');
  assert.deepEqual(ok.output, { exit: 2, verdict: 'UNKNOWN' });
  for (const key of ['verdict', 'passed', 'met']) assert.equal(key in report, false);
  assert.equal(status, 1);
});
