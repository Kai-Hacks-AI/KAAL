---
id: C1
guid: 16f55428-ac1e-43b1-9f9d-eddce1fab071
---

# PLAN - kaal-plans rc0: declare the Change standard

## Why

A package's `02-changes` carries the plan to move current truth (`main`) to intended truth (the solution folders). Today each author writes it their own way, so neither an agent nor a Judge can tell what a Change closes and what it waits on. kaal-plans declares that standard. It does not observe (TESTS), judge "blocked, ready or done" (CONTROLS) or import either: it supplies the standard and executable conformance Cases, and a consumer runs them through its own Observer.

## What is learned, not built for its own sake

rc0 is the smallest content that can challenge whether kaal-tests (and the others) plan correctly. Every Case comes from a finding seen in the specimens [#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807), [#3808](https://github.com/Kai-Hacks-AI/KAAL/pull/3808) and [#3809](https://github.com/Kai-Hacks-AI/KAAL/pull/3809):

| Case | Checks | Finding |
| --- | --- | --- |
| P1 | every gap links by guid a Case that resolves it | #3808: gaps point at prose, not at a Case |
| P2 | that Case is RED on the current state, or the gap says `regression: true` | #3808: a gap whose Case was already GREEN |
| P3 | every block has need, why, met-when, no solution, no owner, and a Case that verifies it | #3807, #3808: blocks mixed need and solution |
| P4 | no Change content outside `02-changes`, no change talk in `10` to `15` | #3808: intent and architecture carried change talk; Change record under `.kaal/` |
| P5 | target Cases in the solution's `test-cases`, change-only Cases in the Change | #3808: `cases/` inside the Change |
| P6 | every element has id and a unique guid | #3809 |

The Cases are RED at this PLAN: the standard they check does not exist (G1). They run against `KAAL_PLANS_TARGET`, a package directory, by default kaal-plans itself.

## The move

Current truth: nothing (kaal-plans does not exist on main). Intended truth: the package folders [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with its [test-cases](../../11-requirements/test-cases/), [12-architecture](../../12-architecture/architecture.md), and in DO `13-source/skill` (SKILL.md and `references/change.md`, no scripts). The solution folders hold intended truth with no change talk (P4 checks that on this very package). This folder holds only the delta:

- [gaps/](gaps/): G1 no standard, G2 not shippable, G3 Skill not deployed or evaluated. Each links its RED Case(s) by guid.
- [blocks/](blocks/): B1 build to dist, B3 installer, B4 eval method, in the form of kaal-tests' blocks (B2 is not needed, so the numbers follow kaal-tests for easy comparison). Each has its change-only Case beside it.

## Status: BLOCKED

G1 is wholly kaal-plans' own and could start, but the Change waits as a whole on B1, B3 and B4 being GREEN, as kaal-tests does. kaal-plans names no solution and no owner for them.

## Rehearsal

[RH1](../../20-learnings/rehearsals/RH1/evals.json) (definition only): with and without the Skill, an agent writes a Change for a given gap; the output is checked against P1 to P6. B4 must be met before it runs.

## How kaal-plans and kaal-tests meet

By data, never by import. TESTS runs P1 to P6 and reports what it saw (GREEN, RED or UNKNOWN per Case, with the trace of which Case verifies which element). CONTROLS, or whoever holds both, decides from that report whether a Change is blocked, ready or done. A consumer with only one of them still works.

## How P1 to P6 read against the specimens today

Run as a dry probe (the checks without the standard-exists step), against the packages on #3807 and #3808, and against kaal-plans itself:

| Package | P1 | P2 | P3 | P4 | P5 | P6 |
| --- | --- | --- | --- | --- | --- | --- |
| kaal-plans (this PLAN) | 0 | 0 | 0 | 0 | 0 | 0 |
| kaal-tests (#3807) | 13 gaps carry no Case guid | 0 | 0 | 0 | 0 | 32 elements lack id or guid |
| kaal-packages (#3808) | 4 gaps carry no Case guid | 0 | 4 blocks have no Case | 0 | 0 | 36 lack id or guid |

Read it as findings, not verdicts. Neither specimen is wrong by its own rules; they predate the standard. P2 and P5 had nothing to catch in either, so they are the Cases to watch for being unproven (UNKNOWN is not GREEN). The specimens also place intent, requirements and architecture inside the Change, whereas the standard here puts them in the solution folders and the Change holds only the delta; P4 does not yet see that, a candidate fifth finding for DO.

## Out of scope

Publishing to npmjs, rulesets, the Skill and build themselves (DO), a verdict of any kind, migrating other capabilities' Changes, Core-assigned ids.
