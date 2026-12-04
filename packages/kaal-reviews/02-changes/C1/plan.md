---
id: C1
guid: ce177c73-40ed-4afe-9670-dd375012a970
---

# PLAN - kaal-reviews rc0: run an eval setup as a review, on the PR

## Why

The baseline of 4 December ([20-learnings/baseline](../../20-learnings/baseline/eval-matrix-report.md)) was run by hand, and nothing keeps it current. Kai's idea: **PR, then eval.** While a PR is open, fresh agents run the package's frozen tasks and the result is evidence for review. After approval, the merge queue runs only what is deterministic.

An evaluation is a special case of a review, so the runner is a review runner: scope (the package at its PR head), reference (the baseline: the same tasks at an earlier revision) and criteria (the package's own targets). GUIDES owns creating eval definitions and the standard; REVIEWS owns running one. TESTS observes, CONTROLS judges, GUARDS wires: each is a need here (blocks), none is built or imported here.

This PLAN moves the held TESTS draft [#3836](https://github.com/Kai-Hacks-AI/KAAL/pull/3836) here: its roles are the blocks below. Policy stays with the consumer: following PACKAGES' consumer-owned precedent (`engineering/.kaal/config/publishing.json`), REVIEWS owns generic selectable arms and the configuration contract (REQ5), and the consumer owns its review ruleset. For KAAL, Engineering owns it (P, A and B on the PR, P only in the queue), GUARDS wires it, CONTROLS judges and TESTS observes. TESTS keeps what it owns there (observing each key row, REQ11 and REQ12).

## Current truth and intended truth

Current truth: nothing (kaal-reviews does not exist on main; the legacy `kaal-review` of the focused-review capability is a different thing and is not reused except its words scope, reference and criteria). Intended truth: [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with [test-cases](../../11-requirements/test-cases/), [12-architecture](../../12-architecture/architecture.md), and in DO `13-source` (`skill/` and `scripts/`). This folder holds only the delta.

- [gaps/](gaps/): G1 no definition or report, G2 no arms or scrubbed environment, G3 no selectable arms, G4 not shippable and Skill not evaluated. A gap declares `targets` and no status.
- [blocks/](blocks/): B1 build, B2 pack, B3 installer, B4 eval definition, B5 observer, B6 judge, B7 wirer, B8 agent runtime. Each is a dumb need. B1 to B4 and B6 to B8 have their change Case beside them; B5 follows the Case standard instead: it states only its need and has no Case of its own in this package; a Case that lists B5's guid in `verifies` shows it from the Case side.

## Three kinds of testing

- **Current testing**: nothing on main yet, so nothing to regress.
- **Target testing**: the solution Cases TC1 to TC7, RED until delivered, verifying targets only.
- **Change testing**: one change Case per gap (TC8 to TC11) and per block (TC12 to TC19, except B5, which a supplier Case may verify), verifying the gap or block guid and dying with the Change.

## Smallest setup

1. **Selectable arms** (REQ5): `kaal-reviews run --arms P,A,B`, or `--config <file> --selection <name>` with a consumer-owned `kaal-reviews/config@1` file. REVIEWS has no stations and no policy.
2. **The consumer's ruleset** (not in this package): Engineering names a selection for the PR (all arms, CHECK evidence on the PR) and one for the merge queue (arm P only, deterministic). GUARDS wires them (B7), CONTROLS judges the report (B6).
3. **Rules on main**: any loosening that wiring needs is stated by B7 for Kai's design review. This PLAN authorizes no wiring and no ruleset change, and arms nothing.

## Status: BLOCKED

Open while any block Case is RED, and derived from the Case outcome, never written. No DO, no wiring and no ruleset change in this PLAN.

## Rehearsal

RH1 (an A and B run of a fixture package) is created by GUIDES' method (B4) and recorded under `20-learnings/rehearsals/RH1/` in DO. INT1's Case reads it.

## Out of scope

Creating eval definitions or the standard (GUIDES), observing, judging, wiring (see blocks), models other than the one the Wirer configures, cost and scheduling of agent runs, publishing to npmjs, rulesets, merge-queue changes.
