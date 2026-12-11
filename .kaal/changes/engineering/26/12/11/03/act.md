# ACT - Engineering CHG47: every capability workflow judges in lanes, only the deployed one is hard

This retrospective covers [CHG47](../../../../../../../engineering/.kaal/02-changes/CHG47/plan.md): PLAN [#4925](https://github.com/Kai-Hacks-AI/KAAL/pull/4925), SYNC [#4945](https://github.com/Kai-Hacks-AI/KAAL/pull/4945) and DO [#4950](https://github.com/Kai-Hacks-AI/KAAL/pull/4950). Item 11 of `engineering/13-source/github/workflows/standard.md` now states the lanes `proto`, `next` and `latest`, the one required summary `verify <cap>` fed only by `latest`, the repository-variable flags `KAAL_<CAP>_LANES`, the rule that a disabled `latest` makes the summary UNKNOWN and never PASS, Engineering's own rows outside the lanes, and adoption one Change and one WIRE per workflow. TC638 is GREEN, 5/5 (0/5 before the DO). No workflow, WIRE, ruleset or variable was touched; no lane exists in any workflow yet.

## Liked

- The CPO hold on a disabled `latest` closed a real gap in the PLAN before it was written into the standard: a skipped hard lane must not turn a required row green.
- The standard is data: TC638 reads it as data and runs no workflow.

## Learned

- A PLAN that states a rule for the future needs its enforcement shown during adoption, not by the Case: TC638 proves the standard says it, nothing proves a workflow behaves that way yet (the CPO says so too).
- The Owner's invariant (12-11): Current is main, Target is the branch, a Change is its folder. Change Cases verify the declared delta and retire at closure; permanent Cases verify conformance independently. A comparison of a move or a rename has to cover the full affected permanent scope, not only the Change Cases (see CHG50).

## Lacked

- Enforcement is not demonstrated: no workflow has lanes, no flag exists, no required summary reports UNKNOWN for a disabled `latest`. The first adoption Change (hosts or releases) has to show it, with its own WIRE and the Owner's go.
- One Case of the workflows folder, `kaal-hosts.case.test.ts` (planned rows), was red on the collector from CHG46's move; it is not CHG47's and is handled by CHG50.

## Longed For

Promotion, then the adoption Changes, one per workflow and each ending in its own WIRE: first the proto rows for hosts and releases, then the new capability workflows. Githooks and similar machinery follow as their own Changes. Flipping a flag is the Owner's own activation.

## Closed

The Change is closed on its collector `kaal/engineering/workflow-lanes`. Nothing is claimed about `main` before the promotion.
