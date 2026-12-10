# ACT - kaal-changes: ids are CHG<n>, GAP<n> and BLK<n>, verified through a documented public check

This retrospective covers [CHANGES CHG4](../../../../../../../packages/kaal-changes/02-changes/CHG4/plan.md): the PLAN [#3933](https://github.com/Kai-Hacks-AI/KAAL/pull/3933), its amendment 1 [#3961](https://github.com/Kai-Hacks-AI/KAAL/pull/3961), the collector SYNC [#3959](https://github.com/Kai-Hacks-AI/KAAL/pull/3959) and the DO [#3946](https://github.com/Kai-Hacks-AI/KAAL/pull/3946). It follows Kai's three-letter id ruling (REQ7) and the Owner's option B for the public check (REQ8).

## Liked

The rule is small and checkable. REQ7 states only the naming contract, and the requirement Case TC1 verifies it through the same public interface a consumer reads. The check returns facts `{ rule, element, found, expected }` and never a verdict, so TESTS observes, CONTROLS judges and CHANGES stays inside what it owns. This Change follows its own rule (CHG4, GAP1), and the change Case TC2 verifies the gap's delta directly, with no Observer report.

## Learned

- A Case that imports an internal function is the first thing a review reads as a leak. Decide the public interface in the PLAN before the target Case reaches for it. Amendment 1 existed only because TC1 imported `k8`.
- Absence is a fact, not a blank. The first `check` left out the REQ5 reference when it was missing, which read as conforming; a missing reference is now found `missing` against what the rule expects.
- A DO that waits on another collector's promotion is cheaper to rework after the SYNC than before: the C1 DO moved the reference and the fixture, and amending twice would have been waste.
- A negative fixture for a valid Change id in a wrongly named folder caught a case the id check alone would pass.

## Lacked

C1 to C3 still carry the old ids (`C<n>`, `G<n>`, `B<n>`) until each is next touched; the check reports them, with no sweep and no guid change. The precise interface design is the CTO's, so `check` is the minimal contract that lets TC1 and TC3 verify.

## Longed For

Promote CHG4, then switch each existing Change to the new ids when it is next touched. Let a consumer's Observer read the `check` facts, and let CONTROLS decide what they mean.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-gap-ids`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done. C1's G2 and G3 stay open on real consumer and rehearsal evidence and are not part of this ACT.
