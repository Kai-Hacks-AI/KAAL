/*---
id: TC6
guid: 94d0199e-39b5-4d70-aacf-7009d87a951a
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Negative observations of REQ3, through the public command only: the Publisher identity is refused, and the result carries no identity report.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../13-source/kaal-hosts.ts', import.meta.url));
const identity = (scenario: string) => spawnSync(process.execPath, [command, 'publisher', 'identity', '--declarations', fileURLToPath(new URL(`./fixtures-publisher/${scenario}/`, import.meta.url))], { encoding: 'utf8' });

for (const [scenario, why] of [
  ['no-logo', 'a Publisher with no logo'],
  ['two-abilities', 'a Publisher with more than the one ability'],
  ['no-abilities', 'a Publisher with no ability'],
  ['other-ability', 'a Publisher with an ability other than create-release-tag'],
] as const) {
  test(`TC6 verifies REQ3: ${why} has no identity`, () => {
    const r = identity(scenario);
    const result = JSON.parse(r.stdout.trim().split('\n').pop() ?? '');
    assert.notEqual(r.status, 0, r.stdout);
    assert.equal(result.outcome, 'FAIL', 'a Publisher that is not valid is a finding, not an execution error');
    assert.equal(result.detail, undefined, 'no identity report is carried');
    assert.match(JSON.stringify(result.diagnostics), /publisher/);
  });
}
