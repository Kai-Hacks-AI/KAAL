---
id: C1
guid: fbe08d1e-1495-4e2f-bd21-c04ab1e036e8
---

# PLAN - kaal-changes rc0: declare the Change container

## Why

Where a Change lives, what it is made of, what each element is called and which Cases belong to it should be one declared thing. Today each package places its Change its own way (the specimens #3807, #3808, #3809 differ), so neither an agent nor a Judge can find the plan, its gaps and its prerequisites without reading prose. kaal-changes declares that container. It was split out of the first kaal-plans PLAN ([#3810](https://github.com/Kai-Hacks-AI/KAAL/pull/3810)) on the CPO's hold: what a gap or a prerequisite *states* is planning content and stays with kaal-plans; where it lives and how it is identified is the container.

Neither imports the other. They meet by guids and data: kaal-plans needs the container (its B2), kaal-changes needs the planning content definition (its B2). Each states the other as a need only, naming no owner. TESTS observes the Cases and CONTROLS judges "blocked, ready or done"; neither is imported.

## What is learned, not built for its own sake

rc0 declares the smallest container that lets other capabilities find and link planning content: structure, identity, Case placement. Lifecycle across plan, do, check and act, and continuity of a Change through it, are the container's to declare later, when a real finding asks for it.

| Case | Checks | Finding |
| --- | --- | --- |
| K1 | no Change content outside `02-changes`; no change talk in `10` to `15` | #3808: intent and architecture carried change talk; Change record under `.kaal/` |
| K2 | target Cases in the solution's `test-cases`; change-only Cases in the Change | #3808: `cases/` inside the Change |
| K3 | every element has id and a unique guid | #3809 |

The Cases are RED at this PLAN: the standard does not exist (G1). They run against `KAAL_CHANGES_TARGET`, by default kaal-changes itself.

## The move

Current truth: nothing (kaal-changes does not exist on main). Intended truth: [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with [test-cases](../../11-requirements/test-cases/), [12-architecture](../../12-architecture/architecture.md), and in DO `13-source/skill` (SKILL.md and `references/change.md`, no scripts). This folder holds only the delta:

- [gaps/](gaps/): G1 no container standard, G2 not shippable, G3 Skill not deployed or evaluated. A gap declares `targets` (guids of REQ, NFR, intent) and no status; it is open while a target Case for them is RED, plus any change Case that verifies it. Target Cases live in the solution and verify only targets; only change Cases verify a gap or block.

## Three kinds of testing

- **Current testing** is regression: the Cases already on main stay GREEN through the Change.
- **Target testing** is the solution Cases for the intended truth (K1 to K3): RED until delivered, then current testing once merged.
- **Change testing** tests the delta and dies with the Change: each gap has its change Case beside it (`gaps/G<n>-*.test.ts`, `verifies: [gap guid]`), RED while a target Case for the gap's targets is RED or a target has no Case. Block Cases are change Cases too.
- [blocks/](blocks/): B1 build to dist, B2 planning content, B3 installer, B4 eval method, each a dumb need (id, guid, need, role) with its change-only Case beside it; the Case verifies the block and is the evidence.

## Delivery order

The minimal container reference (`13-source/skill/references/change.md`, declaring `change-container`) is delivered first, by its own small Change C2 (guid 11809b0b-4af1-4878-a259-1d7ac34ebe09), so that kaal-plans can publish its planning content against it. C1 does not wait for it, and C2 does not complete C1: C1 delivers the full standard and the Skill and stays blocked.

## Status: BLOCKED

The Change waits as a whole on B1 to B4. A block holds no status: it is open while its Case (`verifies: [block guid]`) is RED, and that is derived from the Case's outcome, not written anywhere. No solution and no owner is named.

## Rehearsal

[RH1](../../20-learnings/rehearsals/RH1/evals.json), definition only. The result is the observed difference, including no difference.

## How K1 to K3 read against the specimens today

Dry probe (the checks without the standard-exists step), against #3807, #3808 and kaal-changes itself:

| Package | K1 | K2 | K3 |
| --- | --- | --- | --- |
| kaal-changes (this PLAN) | 0 | 0 | 0 |
| kaal-tests (#3807) | 0 | 0 | 32 elements lack id or guid |
| kaal-packages (#3808) | 0 | 0 | 36 elements lack id or guid |

Findings, not verdicts. K1 and K2 caught nothing in either specimen, so they are unproven (UNKNOWN is not GREEN). Both specimens place intent, requirements and architecture inside the Change, whereas the container here puts them in the solution folders and the Change holds only the delta; K1 does not yet see that, a candidate for DO.

## Out of scope

What a gap or prerequisite states (kaal-plans); lifecycle and continuity across plan, do, check and act (later, on a finding); publishing to npmjs; rulesets; the Skill and build themselves (DO); a verdict of any kind; migrating other packages' Changes.
