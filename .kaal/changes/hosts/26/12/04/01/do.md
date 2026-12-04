# DO - Prove a Node 24 Case run

Implements the [HOSTS PLAN](../../../../../../../packages/kaal-hosts/02-changes/C1/plan.md) and [REQ1](../../../../../../../packages/kaal-hosts/11-requirements/req1.md).

The [HOSTS supplier Case](../../../../../../../packages/kaal-hosts/11-requirements/test-cases/T1.test.mjs) starts a separate Node process and verifies the version and outcome of the fixture. The existing `controls ACT` carried-Case lane runs the Case and reports its actual Node version and result. Local verification requires a fresh fixture run and the retained record from [the initial Node 24 CI trial](https://github.com/Kai-Hacks-AI/KAAL/actions/runs/47348913618/attempts/1).
