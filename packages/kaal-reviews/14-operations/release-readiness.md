---
id: RR
guid: 2b7a2880-ecdb-4193-9795-ec39c5fb63d6
---

# Release readiness: kaal-reviews 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Not shipped. Readiness is not completeness: a requirement deferred does not stop rc.0 if the delivered scope is coherent, verified and useful. Last updated 2026-12-05.

## Delivered scope

Nothing is delivered. kaal-reviews is not on main: it exists only as a PLAN on the collector `kaal/engineering/kaal-reviews-rc0` (PRs #3837, #3855, #3877, #3886, #3893, #3896, all merged there), cut before main moved, with no `package.json`, no `13-source`, no `dist` and no Skill. Every target Case is RED and the supplier-need Cases are UNKNOWN (no Observer report has been passed in).

## Intended rc.0 scope

REVIEWS validates intent and outcomes through agent or human judgement (public command `kaal-reviews validate`). It is judgement-based, not deterministic, and assumes no decision authority. For rc.0 that is CHG2's scope: a review is declared (REQ1), what was observed is reported against a baseline with no verdict (REQ4), and a reviewer's findings, supplied by the commissioning party, are validated into reasoned conclusions and recommendations kept apart from execution and evidence (REQ6), shipped with its Skill. No agent orchestration is needed: external commissioning is sufficient. Deferred, and not needed for rc.0: agent orchestration, running agent arms, the scrubbed environment and the arm selection (REQ2, REQ3, REQ5, in C1). Not REVIEWS' to do: deciding or approving (the commissioning party), wiring (Engineering owns composition and wiring), creating eval definitions (GUIDES) and the learning kind that records what was learned (LEARNS). It has no implementation dependency on another functional KAAL capability (NFR1).

## Outstanding Changes

- **CHG2** (this record's PLAN): the first slice above. Blocked by BLK1 to BLK4.
- **C1**: the rest (arms, scrubbing, selection, Skill and rehearsal). Blocked by B1 to B8. Its G1 closes with CHG2's GAP1, and its B1 to B3 are removed in an amendment after CHG2.
- **Collector**: `kaal/engineering/kaal-reviews-rc0` needs a SYNC with main before any promotion (main moved on; the collector cannot be fast-forwarded).

## Dependencies

All are supplier needs, shown by the supplier's own Case in the Observer report, never by running a Case:

| Need | Supplier | Needed by | State |
| --- | --- | --- | --- |
| Build to dist | PACKAGES | CHG2 BLK1, C1 B1 | UNKNOWN (no report passed in) |
| Pack from dist | PACKAGES | CHG2 BLK2, C1 B2 | UNKNOWN |
| Deploy by installer | BOOTS | CHG2 BLK3, C1 B3 | UNKNOWN |
| Command contract (exit codes, output, execution vs evidence vs conclusions) | SHARES (does not exist yet) | CHG2 BLK4 | UNKNOWN (supplier guid not confirmed) |
| OS and file access, if needed | HOSTS (foundational, only as justified) | NFR1 | none declared |
| Eval definition | GUIDES | C1 B4 | UNKNOWN, deferred scope |
| Observe rows | TESTS (TC38) | C1 B5 | UNKNOWN, deferred scope |
| Judge the report | CONTROLS | C1 B6 | UNKNOWN (supplier guid not confirmed), deferred scope |
| Wire the review ruleset | GUARDS and Engineering | C1 B7 | UNKNOWN (supplier guid not confirmed), deferred scope |
| Fresh agent session | a runtime provider (not assigned) | C1 B8 | UNKNOWN, deferred scope |

## Shared gates (referenced, not copied)

- **S** Ship and Confirm: PACKAGES (CHG8 #3981, CHG10 #3978). Not started for kaal-reviews.
- **T** Tag protection, including operational tag creation: Engineering's ruleset (#3973). Publisher declaration and ruleset alone are not enough. Not started for kaal-reviews.
- **G** CI evidence: the CI run on the exact head, not GUARDS itself. Not started for kaal-reviews.
- **Kai's publish go**: not given; nothing is authorized.

## Publication status

Not packed, not published, not authorized. Next npm version when it ships: `0.0.1-rc.0` on dist-tag `next`.
