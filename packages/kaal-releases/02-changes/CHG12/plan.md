---
id: CHG12
guid: 484e03d8-54fa-49ad-ab9b-a89a01f288ca
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: e07d03e6-d7ad-46f2-8655-128aea92e9c8
    kind: planned
    reason: GAP1 - a delivery whose paths have different complete routes is judged hop by hop and passes; RED until the CHG12 DO
---

# PLAN CHG12 - one delivery, one complete route: clarify the Intent, the Requirement and the Architecture of the envelope

## Why

Owner/CPO on Engineering's CHG55 (#5029, 12-12): one delivery envelope, one complete route. Paths with identical complete routes may travel together; different routes need separate envelopes even if individual hops coincide; SYNC is a separate operation. The CPO withdrew the earlier split refinement, CHG55 stays as written, and RELEASES is asked to inspect and clarify its existing Intent (why independently governable deliveries matter), Requirements (one envelope, one complete route) and Architecture (a platform-independent envelope, realised as a pull request on GitHub; RELEASES judges, Engineering presents), without creating new objects automatically and without expanding CHG55. I inspected what RELEASES already says: the Intent (INT1) does not say why a delivery is split at all, REQ3 judges a delivery hop by hop per path (a delivery fits when each path's nearest config has the hop), and there is no architecture statement, since the package has no `12-architecture` folder. This PLAN clarifies the first two and states the third where it can live today.

## Inspection

| Concept | Today | Clarification here |
| --- | --- | --- |
| Intent | INT1 names Release, Scope, Sure; nothing says why deliveries are governed separately. | One sentence block in INT1: a delivery is independently governable so that what travels together has one owner, one route and one review, and so that a change of one route (its rules, its stations) can never carry or hide another's. |
| Requirement | REQ3: each path is judged on the hop; two paths whose routes differ but share the hop (`any -> wire/* -> main` and `any -> integrating/* -> wire/* -> main`, both ending `wire/x -> main`) pass together. | REQ3 amended (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`): a delivery is one envelope with one complete route. Every governed path of one delivery has the same complete route (the same routes of its nearest config, step for step); paths with different complete routes are FAIL naming the paths, even where one hop coincides. Ungoverned paths have no route and ride as today. A SYNC is a separate operation and is not an envelope of content: the rule is not applied to `--sync`. |
| Architecture | None stated. | The envelope is platform-independent: RELEASES' term is a delivery (`--from`, `--into`, paths). On GitHub it is a pull request; RELEASES judges whether the delivery fits, Engineering presents (the check, the summary, the split guidance). Stated in REQ3's closing sentence, not in a new object. |

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-one-delivery-one-complete-route.md) | A delivery with paths of different complete routes passes when each route has the hop. | REQ3 amended as above: one delivery, one complete route; a SYNC is outside the rule. |

## What the DO does

- Judges, after the per-path verdicts, that the governed paths of a non-SYNC delivery share one complete route (the nearest config's routes compared as ordered lists of steps); otherwise FAIL with a `DELIVERY_MIXED_ROUTES` diagnostic naming the paths and their configs, and `detail.routes` listing the distinct routes. A SYNC is not subject to it.
- Amends REQ3 and INT1 by the sentences above, documents the rule in the Skill and README, and its permanent Case TC7 on touch. Nothing else: no new object, no change to discovery, reservation, `status`, `check` or `next`.

## Test Cases

[TC31](gaps/GAP1-one-delivery-one-complete-route.case.test.ts) verifies [GAP1](gaps/GAP1-one-delivery-one-complete-route.md), RED today: two folders with routes `any -> wire/* -> main` and `any -> integrating/* -> wire/* -> main` deliver together on the hop `wire/x -> main` and the real command refuses. Guards GREEN before and after: two folders with identical routes pass together, an ungoverned path rides with a governed one, and a SYNC carrying the same two folders still passes.

## Needs (stated, not placed)

Engineering (CHG55): presenting the summary and the split guidance on GitHub; nothing here asks it to change its scope. No WIRE, ruleset, tag or publication.

## Owner decisions

1. The architecture statement stays a sentence in REQ3 because creating `12-architecture/` would be a new object. If the Owner wants the architecture of RELEASES as its own file, that is a separate, later step.
2. Complete routes are compared as sets of lines, each line with its steps in order: two configs that list the same routes in a different line order are the same complete route; a different step order is a different route.

## Not here

No WIRE, ruleset, tag or publication; no new object; no change to CHG55 or to another RELEASES behaviour; no `delegate`; no split tooling.
