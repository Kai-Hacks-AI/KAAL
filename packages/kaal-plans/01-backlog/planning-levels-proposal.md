# Proposal: one planning artifact, four levels

Temporary, for discussion with the Owner and CPO. Not for merge. No implementation is commissioned; technical realization stays with the CTO. This revision supersedes the three-level draft (Owner/CPO alignment, 2026-12-06).

## The four levels

Product Portfolio Plan, then Product Plan, then Release Plan, then Change Plan. Each lower Plan answers higher intent. Evidence flows upward, intent flows downward.

| Level | Plan of | Domain semantics from | Answers |
| --- | --- | --- | --- |
| 1 Portfolio | the products together | PRIORITISES (allocation across the hierarchy) | what do the products deliver, in which order, with which cross-product dependencies? |
| 2 Product | one product (a package set or a package) | PRIORITISES | which Releases deliver this product's intent? |
| 3 Release | one finite, versioned Release in a consumer | RELEASES | is this Release's scope delivered and ready? |
| 4 Change | one Change | CHANGES | may this Change start, and is its delta delivered? |

Capabilities around the levels:

| Capability | Role |
| --- | --- |
| STRATEGISES | establishes strategic direction (above the Portfolio) |
| CURATES | maintains unplanned ideas and backlog at every level |
| PRIORITISES | owns prioritisation and allocation (replaces ROADMAPS) |
| PLANS | owns the common artifact |
| RELEASES, CHANGES | add domain semantics to the artifact at their level |

## The common artifact (PLANS)

One form at every level:

1. **GAP** expresses the intended outcome delta of this level. **BLK** expresses a supplier need. They are different things and a level uses each for its own purpose.
2. **Each level owns its own Test Cases, GAPs and BLKs.** A Case `verifies` a guid of its own level. It never substitutes for a lower level's Case and a lower level's Case never verifies a higher level's outcome.
3. **Evidence is an Observer report**; status is derived, never written. Missing evidence is UNKNOWN, never GREEN; UNKNOWN is open.
4. **A plan with no blocks is valid.** Absence of evidence is not readiness: a plan with no blocks is not thereby ready.
5. **Readiness, closure and publication remain distinct.** Ready means the work may start or the scope is delivered; closure is the ACT; publication is the Owner's own go.
6. **Pointing, not copying.** A higher level points at a lower level's verdict by guid. It does not copy lower-level needs, Cases or evidence.

## How evidence and intent connect

- Downward: a higher level states intent as GAPs. A lower level's Plan names which higher GAP it answers by guid.
- Upward: a higher level's BLK asks for "the lower plan is met". Its Case reads the Observer report of the lower level's Cases. The lower plan's own Cases still decide that verdict.
- The outcome of a higher level is verified by a Case of that level. Lower-level GREEN is evidence, not the outcome.

Worked examples already on the repository, for alignment:
- PLANS CHG4 (the PLANS release PLAN) is a Release Plan: seventeen blocks (nine product, eight release), each with a Case reading an Observer report.
- The PRIORITISES CHG1 PLAN (#4161) states the ordering across the hierarchy and pointing-not-copying (REQ1).
- The RELEASES CHG1 PLAN (#4162): a Release is ready only when all blocks are GREEN.
- The cross-package Release page (#4152, under `engineering/roadmaps/`) is the practical learning case for level 1.

## Placement (unchanged, for discussion only)

Package-level target: `00-strategy`, `01-backlog`, `02-releases`, `03-changes`. Cross-package artifacts live provisionally under `engineering/roadmaps/` (unnumbered), since Engineering is a consumer. No migration, rename or WIRE is authorized or proposed. Effects to weigh before any decision: the kaal-engineering layout, PACKAGES Pick layout checks, every `02-changes` reference in plans, Cases and `kaal-plans ready`.

## Left open on purpose

- When allocation becomes a commitment, and the mechanics of negotiation (who proposes, who may refuse, how a refusal is recorded).
- Whether Product (level 2) and Portfolio (level 1) differ in more than scope.
- Where level 1 and 2 plans live once `engineering/roadmaps/` is no longer provisional.
- Whether `kaal-plans ready` reads all four levels or only Change plans, with the higher levels read through the Observer.

## Not proposed

No change to a package's responsibilities, no new command, no script, no migration, no WIRE, no publication.
