# Portfolio release coordination (temporary)

Temporary coordination surface between the Owner/CPO and the Promoting worker. It holds the overarching release plan across all KAAL packages: sequence, dependencies, blockers, evidence readiness and open Owner decisions. It is **not** a product Change, **not** a replacement for package-owned release PLANs, and is **not intended to merge**. The worker keeps it current; where this page and a package-owned artifact disagree, the package-owned artifact wins and this page is wrong.

Rules carried from the Owner: BOOTS is the first npmjs publication (`0.0.1-rc.0`, dist-tag `next`, first publish manual by the Owner). UNKNOWN is never GREEN. Only a GREEN observation closes a block. Evidence must relate to the relevant source revision and the exact release artifact. No WIRE, ruleset, permission, publication or enforcement change without an explicit Owner go.

Owner clarification (PR #4113): this page is a practical experiment for ROADMAPS (planning across the product portfolio: release sequencing, priorities, dependencies). PLANS owns the generic PLAN artifact; CHANGES, RELEASES and ROADMAPS own their domain semantics and compose with it. This page introduces no parallel plan format and implements nothing in PLANS.

Last updated: 2026-12-06, main `bc4e7225`.

## 1. Delivery path (BOOTS first)

Cases GREEN on main -> Pick -> Pack -> independent eval -> Owner authorization -> Tag -> Bind -> Publish -> Confirm.

| Step | State | Evidence / pointer |
|---|---|---|
| Cases GREEN on main | IN PROGRESS | BOOTS CHG8 (SHARES adoption) DO #4149 and SYNC #4150 (waiting on CPO); BOOTS release PLAN #4111 (amendment requested) |
| Pick | on main | PACKAGES C12 Pick fix; CHG14 (Pick carries bundled dependencies) promoted in #4143 |
| Pack | UNKNOWN for the BOOTS artifact | no packed BOOTS artifact observed yet |
| Independent eval | NOT STARTED | one capability at a time, on the exact release artifact |
| Owner authorization | OPEN Owner decision | artifact-specific, after eval |
| Tag | BLOCKED | PACKAGES CHG10 BLK3 (immutable release tags, Engineering TC8) and tag protection; WIRE 1 trial authorized by the Owner |
| Bind / Publish / Confirm | NOT STARTED | PACKAGES CHG10 (rc.0 is manual by the Owner) |

## 2. Promotion queue (one at a time)

Promoted this session: TESTS CHG7 (#4114), SHARES CHG3 (#4121), PACKAGES CHG13 (#4136), PACKAGES CHG14 (#4143).

| Position | Item | State |
|---|---|---|
| seat | REVIEWS C1 and CHG2 PLANs, #3844 | waiting on CPO review at collector head 46c7e1ba |
| next SYNC | BOOTS CHG8 collector, #4150 | waiting on CPO approval |
| parked | PLANS collector, #4113 | Owner: refresh the SYNC when PLANS reaches its promotion slot, no duplicate |
| later | CHANGES CHG4, LEARNS, HOSTS, retire-legacy-gates, TESTS CHG8 follow-ups, PACKAGES CHG10 | each needs its own readiness check, SYNC and promotion; order by readiness and blocks |

## 3. Package readiness (each package-owned; pointers only)

| Package | Release PLAN / readiness owner | Known state | Evidence readiness |
|---|---|---|---|
| BOOTS | BOOTS #4111 (pattern setter) | CHG8 in flight | UNKNOWN until its Cases are observed GREEN on main on the exact artifact |
| PACKAGES | CHG10 (governed first Ship) | CHG13 and CHG14 on main; CHG10 DO blocked by BLK2/BLK3 and the Owner's go | UNKNOWN |
| TESTS | package readiness record, to be replaced by a Release PLAN | CHG7 `verify` on main | UNKNOWN |
| SHARES | package readiness record | CHG1-3 on main | UNKNOWN |
| PLANS | CHG4 release PLAN #4128 | collector, parked SYNC #4113 | UNKNOWN |
| REVIEWS | readiness record in #3844 | promotion under review | UNKNOWN |
| CHANGES, LEARNS, GUIDES, HOSTS | package-owned | not re-verified for this page | UNKNOWN |

## 4. Dependencies and blockers

- BOOTS publication depends on: PACKAGES Pick/Pack/Ship/Confirm (CHG10), tag protection (Engineering TC8, WIRE 1 trial), BOOTS CHG8 on main, an independent eval of the exact artifact.
- BOOTS CHG8 depends on PACKAGES CHG14 (on main) reaching its collector: SYNC #4150.
- SHARES is the common contract (exit 0-3, result@1, help); consumers reference it and never restate it.
- Every promotion makes the other collectors stale (CTL37), so each next SYNC is raised only after the previous promotion merges.

## 5. Open Owner decisions

1. Artifact-specific authorization of the BOOTS `0.0.1-rc.0` publication (after independent eval).
2. WIRE 1 trial execution details (disposable tags, restoration evidence), already authorized in scope; execution timing is Engineering's.
3. WIRE 3 specific authorization (conditional on Engineering CHG4 and TESTS runtime readiness).
4. Which released PLAN-only promotions follow REVIEWS.
5. Release PLAN pattern acceptance (BOOTS #4111) before other packages adopt it.

## 6. Change log of this page

- 2026-12-06: created at the Owner's request (comment on #4113).
- 2026-12-06: labelled as the ROADMAPS experiment per the Owner's clarification.
