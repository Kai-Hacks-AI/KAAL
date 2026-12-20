# ACT - kaal-changes: list the Changes of a package with release and derived delivery

This retrospective covers [CHANGES CHG6](../../../../../../../packages/kaal-changes/02-changes/CHG6/plan.md): the PLAN [#4626](https://github.com/Kai-Hacks-AI/KAAL/pull/4626), its amendments [#4715](https://github.com/Kai-Hacks-AI/KAAL/pull/4715) and [#4735](https://github.com/Kai-Hacks-AI/KAAL/pull/4735), and the DO [#4729](https://github.com/Kai-Hacks-AI/KAAL/pull/4729). It follows Kai's rulings of 12-10: open Changes come from the CHANGES machinery, status is never declared but derived from evidence, and the consumer composes capabilities.

## Liked

The listing is small and carries what RELEASES reads per Change: `release` (the opaque pointer of the record, through the CHG8 reader) and a derived `delivered`. Delivery needs no marker in any file: it comes from the Observer report the consumer passes in. An established RED, a verifying Test Case reported RED with successful execution in valid evidence, stays RED despite unrelated missing or incomplete evidence. Otherwise insufficient evidence (no report, an unreadable or other-schema report, a failed execution, a verifying Test Case absent from the report, an uncovered gap or block, an incomplete report) is UNKNOWN, never GREEN, and an incomplete report alone is never RED. The Owner/CPO evidence rule (RED is an observed failure only; GREEN needs all verifying Test Cases GREEN with valid, complete and successful evidence) is one function and one Test Case, TC8.

## Learned

- The CPO found a PLAN deficiency, not a DO deviation: REQ9 let a Change be GREEN with a gap or block that no Test Case covers, because only the non-empty set of discovered verifying Test Cases was checked. Amendment 2 added the coverage rule and executable coverage in TC8. When a PLAN derives a verdict from a set, state what an empty or partial set means before the DO, not after the review.
- Three claims are three different Test Cases: a Test Case on a Block establishes Plan readiness, on a Gap Change delivery, on a Requirement product verification. A requirement Test Case is not inherently a substitute for a Gap Test Case. The rule accepts a target Test Case as covering a gap for now; that debt is recorded in the PLAN and evolves through later Changes.
- A PLAN that names a file path must be re-read after a Change moves the package: CHG7 had moved the library, so amendment 1 moved the listing to the Skill libs and retargeted TC8 by path only.
- The listing depends on the CHG8 reader, so it needed main with CHG8 before its DO; one Promoting SYNC sooner would have saved a round. Ask for the dependency's promotion before the SYNC, not after.
- Use the canonical term Test Case in touched content; no repository-wide change was made.

## Lacked

- No command surface for the listing yet: `kaal-changes` has `help`, `check` and `verify self` only. A command is a later amendment of the command (CHG7).
- Phase (plan or do) and strategy per Change, and the readiness side of the Block, belong to other capabilities and are not here.
- C1 to C3 and CHG4 have no record and are listed from their plans, with no sweep.

## Longed For

Promote CHG6 so RELEASES and the CI info row can read `release` and `delivered` from main, composed by the consumer. Then a PLAN for the command surface of the listing and the rest of the structure (the built `dist/AGENTS.md`), and cross planning (CHG10).

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-open-changes`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.

## Amendment 3 (12-10): delivery is derived from the Gaps alone

PLAN amendment [#4794](https://github.com/Kai-Hacks-AI/KAAL/pull/4794) and DO [#4814](https://github.com/Kai-Hacks-AI/KAAL/pull/4814) follow the Owner rulings that a Change closes 1..n verified Gaps, that nothing verifies the Change itself, and that status is never carried.

**Liked.** Delivery now reads as the Owner states it: a Change is delivered when all its Gaps are GREEN, with RED kept for an observed failure and UNKNOWN establishing neither deficiency nor closure. The aggregation across several Gaps has its own test (all GREEN delivers, one RED is RED, one UNKNOWN or unverified is UNKNOWN, a Gap with no Test Case is UNKNOWN).

**Learned.** The coverage rule of amendment 2 read the readiness evidence of a Block and the requirement Test Case of a Gap's target as delivery. The CPO named both as substitutes; they are removed. A semantic debt that is written down and carried can be settled in one narrow amendment once the Owner rules.

**Lacked.** Changes whose Gaps relied on a target Test Case alone now read UNKNOWN until each Gap has its own Test Case; no sweep was done. Where an identified Gap that no Change holds is stored is the CTO's decision (CHG11 lists it by its `kind`).

**Longed for.** Promote CHG6 amendment 3 so the listing on `main` drops `blocks`; RELEASES reads only `release` and `delivered` and is unaffected.

**Closed.** On the collector `kaal/engineering/kaal-changes-delivery-gaps-plan`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE.
