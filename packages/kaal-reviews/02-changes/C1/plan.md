---
id: C1
guid: ce177c73-40ed-4afe-9670-dd375012a970
---

# PLAN - kaal-reviews rc0: run an eval setup as a review, on the PR

## Why

The baseline of 4 December ([20-learnings/baseline](../../20-learnings/baseline/eval-matrix-report.md)) was run by hand, and nothing keeps it current. Kai's idea: **PR, then eval.** While a PR is open, fresh agents run the package's frozen tasks and the result is evidence for review. After approval, the merge queue runs only what is deterministic.

An evaluation is a special case of a review, so the runner is a review runner: scope (the package at its PR head), reference (the baseline: the same tasks at an earlier revision) and criteria (the package's own targets). GUIDES owns creating eval definitions and the standard; REVIEWS owns running one. TESTS observes, CONTROLS judges, GUARDS wires: each is a need here (blocks), none is built or imported here.

This PLAN moves the held TESTS draft [#3836](https://github.com/Kai-Hacks-AI/KAAL/pull/3836) here: its setup (PR check with agent arms, queue check with arm P only, three roles) is REQ5 and the blocks below. TESTS keeps what it owns there (observing each key row, REQ11 and REQ12).

## Current truth and intended truth

Current truth: nothing (kaal-reviews does not exist on main; the legacy `kaal-review` of the focused-review capability is a different thing and is not reused except its words scope, reference and criteria). Intended truth: [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with [test-cases](../../11-requirements/test-cases/), [12-architecture](../../12-architecture/architecture.md), and in DO `13-source` (`skill/` and `scripts/`). This folder holds only the delta.

- [gaps/](gaps/): G1 no definition or report, G2 no arms or scrubbed environment, G3 no stations, G4 not shippable and Skill not evaluated. A gap declares `targets` and no status.
- [blocks/](blocks/): B1 build, B2 pack, B3 installer, B4 eval definition, B5 observer, B6 judge, B7 wirer, B8 agent runtime. Each is a dumb need with its change Case beside it.

## Three kinds of testing

- **Current testing**: nothing on main yet, so nothing to regress.
- **Target testing**: the solution Cases TC1 to TC7, RED until delivered, verifying targets only.
- **Change testing**: one change Case per gap (TC8 to TC11) and per block (TC12 to TC19), verifying the gap or block guid and dying with the Change.

## Smallest setup

1. **PR station** (CHECK of PDCA): the Wirer starts `kaal-reviews run --station pr`; arms A and B run fresh agents per row; the report goes on the PR as review evidence.
2. **Queue station** (after approval): `--station queue` runs arm P only, with no agent; a Judge turns RED or UNKNOWN into an ejection.
3. **Rules on main**: any loosening needed for the PR check or the queue is stated by B7 for Kai's design review. This Change makes none, and arms nothing.

## Status: BLOCKED

Open while any block Case is RED, and derived from the Case outcome, never written. No DO, no wiring and no ruleset change in this PLAN.

## Rehearsal

RH1 (an A and B run of a fixture package) is created by GUIDES' method (B4) and recorded under `20-learnings/rehearsals/RH1/` in DO. INT1's Case reads it.

## Out of scope

Creating eval definitions or the standard (GUIDES), observing, judging, wiring (see blocks), models other than the one the Wirer configures, cost and scheduling of agent runs, publishing to npmjs, rulesets, merge-queue changes.
