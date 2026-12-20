---
id: CHG17
guid: a6a52793-0396-40e4-85a2-07a500b09382
---

# PLAN - kaal-tests: the evaluator handover for RH1

## Why

The RH1 eval definition is approved (CPO, 12-14) and the evaluator is chosen by the Owner alone, not by TESTS; the CPO reviews product intent and handover readiness. What TESTS owes is reviewable, executable material: everything an independent evaluator needs to run RH1 exactly as defined, and nothing that lets the evaluator or TESTS change the definition. SHARES RH3 did this with `pin.json`, `freeze.json` and a run section. This Change does the same for RH1. It prepares; it selects no evaluator, authorises no run, runs nothing and publishes nothing.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-evaluator-handover.md) | RH1 states how to score and what the arms are, but no pin of the source revision and artifact identity an evaluator must reproduce, no freeze of the definition files, and no delivery contract for results. | [REQ28](../../11-requirements/REQ28.md): `pin.json`, `freeze.json` and `HANDOVER.md` in `20-learnings/rehearsals/RH1/`. |

Target Case [TC721](../../11-requirements/REQ28-evaluator-handover.test.ts) sits beside the requirement and is RED at this PLAN. Change Case [TC722](gaps/GAP1-no-evaluator-handover.test.ts) verifies the gap and dies with the Change.

## What the DO does

The three files go in `20-learnings/rehearsals/RH1/handover/`, not beside `evals.json`: the GUIDES eval standard (`kaal-guides verify eval --definition`) allows only `evals.json` and one marker at the top of an eval folder, and a `.json` or second `.md` there turns the definition check FAIL (as it already does for SHARES RH3). A subfolder is outside that rule, so the check keeps passing on the frozen definition.

- **`pin.json`**: the source revision of main the artifact is built from, the package and version, the content and tarball integrity already pinned in `evals.json` (they must be equal), the tarball sha256, and the digest of the shipped Skill. The evaluator builds the artifact from that revision with PACKAGES (Pick, then Pack) and a different value is UNKNOWN for the whole run. Nothing here is a tarball.
- **`freeze.json`**: the sha256 of `evals.json`, `RH1.md` (paths relative to RH1) and `handover/pin.json`, binding the definition at the approved commit; later files in the folder are evidence under `runs/` only.
- **`HANDOVER.md`**: the steps an evaluator follows from the pin to delivery, without choosing a revision, re-pinning, or interpreting the definition: build and compare the artifact; check the freeze; run the four arms cumulatively (bare, agents, skill, script), three repeats, fresh scrubbed sessions, each cell kept as `runs/<id>/<arm>/<task>/<k>/` with the agent'"'"'s `work/`; score with `pilot/score.ts`; score the authoring task'"'"'s quality criteria by a reader against the declared anchors; record the agent and runtime identity or UNKNOWN; deliver every file with an evidence manifest listing each file'"'"'s sha256, the source revision, the artifact digest and the definition digest; classify each finding `release-blocking`, `non-blocking` or `informational`; the evaluator reports and never accepts, the Owner accepts or resolves. Where a lower arm is seen using what belongs to a higher one, that is recorded as a finding.
- **No change** to `evals.json`, `RH1.md` or `pilot/`: the frozen definition is not edited, and `runs/` stays empty.

## Needs, not decided here

The Owner alone chooses the evaluator and authorises any run; neither is decided or implied here. The CPO reviews product intent and handover readiness. The pinned revision is the one the Owner approves when asking for the run; if main moves a TESTS file before the run, the Owner re-pins, never the evaluator.

## Out of scope

No evaluator choice, no run, no results, no tag, WIRE or publication. TC37 stays RED as declared debt until a run re-evaluates the changed Skill.
