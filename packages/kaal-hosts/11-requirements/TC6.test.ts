/*---
id: TC6
guid: 94d0199e-39b5-4d70-aacf-7009d87a951a
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Negative observations of REQ3, through the public library only: the Publisher identity is refused, and the result carries no identity report.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { publisherIdentity } from '@kaihacksai/kaal-hosts';

const identity = (scenario: string) => publisherIdentity({ declarations: fileURLToPath(new URL(`./fixtures-publisher/${scenario}/`, import.meta.url)) });

for (const [scenario, why] of [
  ['no-logo', 'a Publisher with no logo'],
  ['two-abilities', 'a Publisher with more than the one ability'],
  ['no-abilities', 'a Publisher with no ability'],
  ['other-ability', 'a Publisher with an ability other than create-release-tag'],
] as const) {
  test(`TC6 verifies REQ3: ${why} has no identity`, () => {
    const result = identity(scenario);
    assert.equal(result.outcome, 'FAIL', 'a Publisher that is not valid is a finding, not an execution error');
    assert.equal(result.detail, undefined, 'no identity report is carried');
    assert.match(JSON.stringify(result.diagnostics), /publisher/);
  });
}
