# ACT - kaal-plans CHG5, a plan carries its own identity

This retrospective covers [PLANS CHG5](../../../../../../../packages/kaal-plans/02-changes/CHG5/plan.md): the PLAN [#4634](https://github.com/Kai-Hacks-AI/KAAL/pull/4634) and the DO [#4685](https://github.com/Kai-Hacks-AI/KAAL/pull/4685), answering the CHANGES need (CHG8) that a Change folder is `change.md` plus `plan.md`.

## Liked

The need arrived as one sentence and became one requirement, two fixtures and a check. CHG5 followed its own rule (`change.md` CHG5, `plan.md` PLN5). The CPO's request to keep the plan identity separate from an unrelated fix was cheap to honour: the CHG4 `From` rename became its own PR ([#4647](https://github.com/Kai-Hacks-AI/KAAL/pull/4647)) and both landed.

## Learned

- Copying a block format from another package (`Role`) broke P3 here; run the package's own conformance Cases on a new PLAN before raising it.
- A stale collector made unrelated legacy checks red for every PR; a fresh SYNC (#4636) cleared it, and merging the collector into the PR heads kept the approvals.
- A change Case that closes (GAP1) must leave with its gap, or P2 reports a stale gap.

## Lacked

Legacy Changes (C1 to C3, CHG4) keep their identity in `plan.md` until touched, so the check only covers folders with `change.md`. The 17 CHG4 release Cases are still UNKNOWN: no Observer reports and no supplier evidence yet. BLK5 and BLK6 of C1 still wait on PACKAGES and BOOTS evidence. Nothing of PLANS is on `main`.

## Longed For

Promotion of the collector, then the C1 and CHG4 blocks turning GREEN, and the three-level planning discussion (#4151) settled before more plan forms change.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
