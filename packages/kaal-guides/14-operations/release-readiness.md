# Release readiness: @kaihacksai/kaal-guides 0.0.1-rc.0

Living record. Release readiness is not capability completeness, and this record authorizes nothing: publication is the Owner's decision alone ([REQ17](../11-requirements/req17.md)). The record is verified by TC85 (by TC84 while CHG23 was open). An **observed** row is checked against its source; a **decision** row is a human decision recorded as evidence. A decision's source shows that the decision is recorded, never that it is valid.

| item | state | release condition | source | kind |
| --- | --- | --- | --- | --- |
| content on main | CHG19 (authoring eval RH2) and CHG22 (consumer AGENTS.md, TC83) on main | demonstrated | `02-changes/CHG22/retired.md`, `11-requirements/test-cases/TC83-consumer-agents.test.ts`; promotions #4998, #4999 | observed |
| SHARES from npmjs | `@kaihacksai/kaal-shares@0.0.1-rc.0` resolved from the npm registry, no vendored tarball | installed | `package-lock.json` | observed |
| private flag | not set (`package.json` has no `private`, `publishConfig.access` is `public`, and `repository`, `homepage` and `bugs` are set; CHG24, REQ18) | approved | `package.json` | observed |
| RH2 acceptance | accepted by the Owner with CPO qualifications as bounded experiment evidence (functional 39/39/41/42 of 42); not publication authorization | approved | https://github.com/Kai-Hacks-AI/KAAL/pull/5027#issuecomment-7671314457 | decision |
| verify kaal-guides red by design | TC64's RH1 test RED, TC46, TC47, TC55 UNKNOWN; accepted by the Owner, not an rc.0 gate | approved | #5027, #5058 | decision |
| Pick and Pack at main | not run; builds the tarball and checks both digests; whether Pick resolves once `private` is dropped is PACKAGES' call | needs go | #5058 | decision |
| Engineering | no lanes row, WIRE or block for rc.0: the first publish is manual, the publishing workflow serves rc.1 and later; `verify guides` already runs | approved | WIRE #5036 | decision |
| consumer demonstration | not run; an independent fresh consumer installation outside the development repository, from the actual release tarball (both digests verified) and the published `@kaihacksai/kaal-shares`, exercising `help` and a representative GUIDES check, as TESTS CHG14 did; a publication gate | demonstrated | #5080 (the gate); evidence of the run to be recorded here | decision |
| first publish | manual by Kai with the release tag, rc.0 on the `next` dist-tag; the Owner's alone | needs go | #5058 | decision |

## Not in this record

The Release object (`kind: release`) is a separate roadmap step and is excluded from CHG23 and stays a roadmap step. The rc.1 evaluation standard is a backlog item ([#5053](https://github.com/Kai-Hacks-AI/KAAL/pull/5053)).
