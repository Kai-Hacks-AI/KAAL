---
id: PLN8
guid: ba67cd4e-e905-4b4c-86cc-946680594931
---

# PLAN CHG8 - kaal-changes: the Change record `change.md`, with an opaque release pointer

## Why

Kai (12-10): a Change has a plan inside its folder; `plan.md` is where kaal-plans meets kaal-changes, so `plan.md` is PLANS' content and not the Change. CHANGES owns the format of the Change itself, the engineering wiring fills it, and the release target is a fair, opaque pointer: release is managed richer through kaal-releases, but the pointer moves the dependency to the consumer, who composes the two and may use a different release capability. This is the general dependency concept for every KAAL capability except SHARES and HOSTS: no capability depends on another, the consumer composes.

## The move

Current truth: the Change folder carries its identity in `plan.md`. Intended truth: [REQ14](../../11-requirements/REQ14.md) and [REQ15](../../11-requirements/REQ15.md): `02-changes/CHG<n>/{change.md, plan.md, gaps/, blocks/}`, where `change.md` holds `id`, `guid` and the optional opaque `release`, and `plan.md` is PLANS'.

- [GAP1](gaps/GAP1-the-change-has-no-record.md) targets REQ14 and REQ15. The target Cases [TC17](../../11-requirements/TC17.test.ts) and [TC18](../../11-requirements/TC18.test.ts) sit beside their requirements and are RED at this PLAN (the planned RED). The change Case [TC19](gaps/TC19.test.ts) verifies the gap's delta directly and dies with the Change.
- No blocks. Where a need on PLANS arises (what `plan.md` carries as its own id and guid) it is stated to PLANS and not decided here.

## Consequences, stated not swept

- No sweep: Changes without a `change.md` stay legacy and are read from their `plan.md` until next touched (the Owner ruling of 12-04). The check reports the missing record as a fact.
- The listing of [CHG6](../CHG6/plan.md) reads `id`, `guid` and `release` from `change.md`, and from `plan.md` for a legacy Change. This Change does not depend on it, and it does not depend on this one.
- CHANGES imports no release capability and names no release format.

## Not here

Wiring: filling `release`, composing deliveries into a release status, any Observer or CI row. That is Engineering's. PLANS' format of `plan.md`, the command surface, cross planning, any WIRE or publication.

## Status: READY for DO once this PLAN merges

## Amendment 1: where the Cases import from, and the reader of the record (narrow, before the DO)

The DO found two things the PLAN did not state. A Case changed during a DO needs a PLAN amendment first, so this is it. Nothing else changes.

- **Path retarget.** CHG7 moved `check.ts` to `13-source/skills/kaal-changes/libs/`. [TC17](../../11-requirements/TC17.test.ts) imports it from there, by path only. What it verifies stays as it is.
- **The reader of the record.** [TC18](../../11-requirements/TC18.test.ts) read `release` through the listing of [CHG6](../CHG6/plan.md), which is only a PLAN and has no code yet; this Change does not depend on it. The record gets its own documented reader, `records(pkg)` in `libs/record.ts` (see [the record component](../../12-architecture/components/record.md)), shipped in `dist` beside `check`. TC18 reads `release` through it, and the CHG6 listing later takes `id`, `guid` and `release` from the same reader. The verified behaviour is unchanged: the release is carried as written, never validated or resolved, and `null` when absent.
- **Where the pointer is defined.** `change.md`, REQ14, REQ15 and `records` are the definition of the pointer on main once this DO is promoted; a consumer (for example BOOTS) reads `release` from the record without any release capability.

## Amendment 2: TC3 follows the record (narrow, before the DO)

The DO found that reporting a Change folder without a record, which REQ14 requires of the check, changes what a fact of the public check can look like. [TC3](../../11-requirements/TC3.test.ts) verifies the shape of the facts (REQ8) and changes in two places, nothing else:

- The rule of a fact may now also be `REQ14`, so the accepted rules are REQ4 to REQ7 and REQ14.
- The conforming package of its last test is a Change with a record: `change.md` holds the Change id `CHG1`, and `plan.md` is PLANS' file with its own id (`PLN1`). A package with only a legacy `plan.md` now differs by one fact, the missing record, which is what REQ14 states.

What TC3 verifies, that the check reports facts with exactly rule, element, found and expected and never a verdict, does not change. The requirement Cases K1 to K7 do not change.

