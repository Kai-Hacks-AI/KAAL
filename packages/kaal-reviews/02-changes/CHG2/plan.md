---
id: CHG2
guid: 16e68be3-e7f2-4cc1-9ab4-d67886d1e86b
---

# PLAN - kaal-reviews first slice: a review and its findings

## Why

Kai asked each capability to keep a path to `0.0.1-rc.0` (see the [release readiness record](../../14-operations/release-readiness.md)). Readiness is not completeness: C1 stays blocked as a whole by needs that only matter for running agent arms (a runtime, the judge, the wiring), so it cannot be the way to a first release. This small Change is the first coherent, verified and useful scope: **a review is declared, and its findings are reported against a baseline with no verdict** (REQ1 and REQ4). A finding is what a review observed: a row of the package's own targets, its observation and the baseline's, and how they relate. REVIEWS is review to finding. It is not the rehearsal: GUIDES creates eval definitions and LEARNS owns the learning kind that records what was learned. Running agent arms (REQ2, REQ3, REQ5) stays in C1 and is deferred, which does not stop rc.0.

## The move

Current truth: nothing on main. Intended truth: the solution folders already carry REQ1 and REQ4 and their target Cases (the `REQ1` and `REQ4` Cases beside them), so this folder holds only the delta:

- [gaps/GAP1](gaps/GAP1-a-review-and-its-findings.md) (targets REQ1 and REQ4). C1's G1 has the same targets and closes with it, because both read the same target Cases.
- [blocks/](blocks/): BLK1 build, BLK2 pack, BLK3 installer. These are the needs for shipping the first slice, the same needs as C1's B1 to B3 and named again here so that this Change is blocked only by what it needs. C1's copies are removed in the amendment of C1 that follows this slice. No block here names an eval definition, an observer, a judge, a wirer or a runtime: the first slice runs none of them.

## Interface

The public command is `kaal-reviews validate` (CPO handover, 5 Dec): REVIEWS validates intent and outcomes through agent or human judgement, and is not deterministic like TESTS, CONTROLS and GUARDS. `validate <definition>` reports whether the review is declared completely (REQ1); with `--observed` and `--baseline` it reports each row's finding (REQ4). The earlier placeholder commands `check`, `report` and `run` are replaced in this slice by `validate`; `run` (the arms, deferred in C1) is aligned when C1 is taken up. Open, not decided here: whether REVIEWS carries its own conclusion per finding, which REQ4 and NFR1 forbid today ("no verdict", a Judge decides), and whether it adopts the 0, 1, 2 and 3 exit contract of CONTROLS `check`.

## Three kinds of testing

Current testing: none on main yet. Target testing: the REQ1 and REQ4 Cases, RED until delivered. Change testing: GAP1's Case and one Case per block, each verifying its own element, reading the Observer report passed in as `KAAL_OBSERVER_REPORT` and executing no Case. UNKNOWN is skipped, never failed or passed by default.

## Status: BLOCKED

Open while a block Case is not GREEN, derived from the Cases, never written. No DO, no wiring, no ruleset change, no publication.

## Out of scope

Agent arms and the scrubbed environment (REQ2, REQ3, REQ5, in C1), the judge, the wirer, eval creation (GUIDES), the learning kind (LEARNS), publishing to npmjs, tags and rulesets.
