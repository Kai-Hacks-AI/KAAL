---
id: CHG2
guid: 16e68be3-e7f2-4cc1-9ab4-d67886d1e86b
---

# PLAN - kaal-reviews first slice: a review and its findings

## Why

Kai asked each capability to keep a path to `0.0.1-rc.0` (see the [release readiness record](../../14-operations/release-readiness.md)). Readiness is not completeness: C1 stays blocked as a whole by needs that only matter for running agent arms (a runtime, the judge, the wiring), so it cannot be the way to a first release. This small Change is the first coherent, verified and useful scope: **genuine judgement-based validation without agent orchestration** (CPO, 5 Dec). A review is declared (REQ1), what was observed is reported against a baseline with no verdict (REQ4), and a reviewer's findings, an agent's or a human's, are validated into reasoned conclusions with recommendations (REQ6). A deterministic comparison alone is not validation, which is why REQ6 is part of the first slice. REVIEWS assumes no decision authority: the commissioning party brings the reviewer, keeps the decision and composes REVIEWS with whatever else it uses. REVIEWS is review to finding. It is not the rehearsal: GUIDES creates eval definitions and LEARNS owns the learning kind that records what was learned. Running agent arms (REQ2, REQ3, REQ5) stays in C1 and is deferred, which does not stop rc.0.

## The move

Current truth: nothing on main. Intended truth: the solution folders already carry REQ1, REQ4 and REQ6 and their target Cases (beside them), so this folder holds only the delta:

- [gaps/GAP1](gaps/GAP1-a-review-and-its-findings.md) (targets REQ1, REQ4 and REQ6). Its Case tests the delta itself, that the shipped `kaal-reviews validate` answers, and does not read the outcomes of the target Cases. C1's G1 has the same first two targets and closes with it.
- [blocks/](blocks/): BLK1 build, BLK2 pack, BLK3 installer, BLK4 command contract. The first three are the needs for shipping the first slice, the same as C1's B1 to B3, named again here so that this Change is blocked only by what it needs. C1's copies are removed in the amendment of C1 that follows this slice. BLK4 is the need for a common command contract (exit codes, structured output, diagnostics, and execution status kept apart from evidence outcomes and judgement conclusions), from SHARES, whose Cases (TC301 exit code to outcome, TC302 result creation, TC303 inconclusive evidence, TC308 mandatory help) are RED until the SHARES DO. UNKNOWN evidence is evaluated before RED or GREEN, so one missing Case keeps the block UNKNOWN. No block names an eval definition, an observer, a judge, a wirer or a runtime: the first slice runs none of them.

## Interface

The public command is `kaal-reviews validate` (CPO handover, 5 Dec). `validate <definition>` reports whether the review is declared completely (REQ1); with `--observed` and `--baseline` it reports each row's observation against the baseline (REQ4); with `--findings <file>` (`kaal-reviews/findings@1`, supplied by the commissioning party from an agent or a human reviewer) it returns `kaal-reviews/validation@1` with `execution`, `evidence` and `conclusions` kept apart and no decision field (REQ6). The earlier placeholder commands `check`, `report` and `run` are replaced by `validate`; `run` (the arms, deferred in C1) is aligned when C1 is taken up. Exit codes and the structured-output conventions are not defined here: they are the shared contract of SHARES (BLK4), whose vocabulary this Change follows (CPO, 5 Dec): execution is `COMPLETED` or `ERROR`, evidence is `PASS`, `FAIL` or `UNKNOWN`, and a judgement is a conclusion, never an evidence outcome. Exit 0 is PASS or a completed judgement, 1 FAIL, 2 UNKNOWN, 3 ERROR. FAIL is a finding and ERROR an execution problem. Until SHARES is delivered the mapping stays a placeholder; observation values read from an Observer (GREEN, RED, UNKNOWN) keep TESTS' own vocabulary and are not renamed here. The conclusion vocabulary (`met`, `partly-met`, `not-met`, `undetermined`) is a placeholder as well.

Independence (NFR1): the consumer owns composition. kaal-reviews has no implementation dependency on another functional KAAL capability, uses at most the foundational HOSTS and SHARES as justified, has no OS-specific code and no direct Git or GitHub use. Its conclusions derive from KAAL content and the declared criteria.

## Three kinds of testing

Current testing: none on main yet. Target testing: the REQ1, REQ4 and REQ6 Cases and NFR1's, RED until delivered. Change testing: GAP1's Case tests the delta directly and one Case per block verifies its own element, reading the Observer report passed in as `KAAL_OBSERVER_REPORT` and executing no Case. A supplier's evidence counts for GREEN and for RED only from a report of schema `kaal-tests/observer@1` that is complete and shows a succeeded execution of that Case. UNKNOWN is skipped, never failed or passed by default.

## Status: BLOCKED

Open while a block Case is not GREEN, derived from the Cases, never written. No DO, no wiring, no ruleset change, no publication.

## Out of scope

Agent orchestration (starting or driving a reviewer), agent arms and the scrubbed environment (REQ2, REQ3, REQ5, in C1), a decision or approval (the commissioning party), the wirer (Engineering), eval creation (GUIDES), the learning kind (LEARNS), publishing to npmjs, tags and rulesets.
