# ACT - kaal-plans C2 on the eval baseline

This retrospective covers [PLANS C2](../../../../../../../packages/kaal-plans/02-changes/C2/plan.md), delivered in [#3865](https://github.com/Kai-Hacks-AI/KAAL/pull/3865). It lets B2 of CHANGES C1 and the other consumers read a plan against a real planning reference.

## Liked

The eval baseline found three concrete defects in kaal-plans that its own Cases had not: the missing reference, `status` hiding in block frontmatter, and checks that could only score their own package. Each became a gap with its own change Case, and each Case went from RED to GREEN, then left with the Change.

## Learned

- A Case never changes during a DO. The first DO changed P1 to P3 and P8 and was held twice: the CPO required the Case amendments in a PLAN first. That cost two rebuilds.
- One relationship carries verification: a Case verifies a target guid, a block included. A block knows nothing about Cases, so `verifiedBy` is gone.
- A gap that needs another Change's deliverable belongs to that Change: G7 (the empty-plan verdict) moved to C1 and broke a dependency cycle between C1 and C2.

## Lacked

The readiness script, so P4 and P8 stay RED. Nothing is on `main` yet. The helpers `gapOpen` and `assertSupplierCaseGreen` still execute Cases and are transitional until the Runner and Observer replace them.

## Longed For

PLANS on `main`, so CHANGES C1 B2 is verifiable. Then the C1 DO: the readiness script, the Skill and the shippable package, and the rework of the transitional helpers as its own small Change.

## Closed

The Change is closed on its collector. What `main` teaches after the promotion is not claimed here. No npmjs publication, ruleset, WIRE or migration of other packages was done or implied.
