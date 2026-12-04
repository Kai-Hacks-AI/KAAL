# DO - Prove a Node 24 Case run

Implements the [HOSTS PLAN](../../../../../../../packages/kaal-hosts/02-changes/C1/plan.md) and [REQ1](../../../../../../../packages/kaal-hosts/11-requirements/req1.md).

The [HOSTS supplier Case](../../../../../../../packages/kaal-hosts/11-requirements/test-cases/T1.test.mjs) starts a separate Node process, checks that the fixture completed, and verifies the version it observed. The workflow retains the run attempt, revision, version and outcome. Local verification requires the retained CI record and a fresh fixture run.
