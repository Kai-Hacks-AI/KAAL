/*---
id: TC6
guid: 94d0199e-39b5-4d70-aacf-7009d87a951a
verifies: [5eafbc2b-53b2-49c0-8659-a9e2a34be1f4]
---*/
// Negative observations of REQ3, through the public library only: the identity of an invalid declaration is refused, and the result carries no identity report.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { appIdentity } from '@kaihacksai/kaal-hosts';
const identity = (scenario) => appIdentity({ app: 'example', declarations: fileURLToPath(new URL(`./fixtures-github-apps/identity-refused/${scenario}/`, import.meta.url)) });
for (const [scenario, why] of [
    ['no-abilities', 'an App with no ability'],
    ['other-ability', 'an App with an ability outside the vocabulary'],
]) {
    test(`TC6 verifies REQ3: ${why} has no identity`, () => {
        const result = identity(scenario);
        assert.equal(result.outcome, 'FAIL', 'an App that is not valid is a finding, not an execution error');
        assert.equal(result.detail, undefined, 'no identity report is carried');
        assert.match(JSON.stringify(result.diagnostics), /example/);
    });
}
