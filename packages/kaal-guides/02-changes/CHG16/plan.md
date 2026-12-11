# PLAN - GUIDES eval of its own packed artifact

## Intent

Kai (2026-12-10): GUIDES' own eval **must run before rc.0**, and the evaluator is the Owner's choice. The eval standard is on main (CHG9, [REQ10](../../11-requirements/req10.md), `kaal-guides verify eval`); GUIDES has no eval of itself that follows it. This Change adds the **definition** of that eval, piloted, and nothing else. It does not run the eval, choose an evaluator or publish. The release gates that bind a run to the packed rc.0 artifact are CHG15's and sit in the release record.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-guides-eval.md) | GUIDES has only pre-standard rehearsals (`20-learning/rehearsal/`, `definition.json`, `with_skill`/`without_skill`), which stay as history. No `RH1` follows REQ10, names the subject, pins the artifact or pilots a task. | [REQ15](../../11-requirements/req15.md): `20-learnings/rehearsals/RH1/` holds `evals.json` and `RH1.md`, names `@kaihacksai/kaal-guides`, pins the packed artifact, and `verify eval` finds only the run missing (UNKNOWN). |

## What the DO does

- **Folder.** `packages/kaal-guides/20-learnings/rehearsals/RH1/` (the layout's place for rehearsals; `RH<n>` is the id family). The earlier `20-learning/rehearsal/` records are not moved or edited: assessed individually, not swept.
- **Tasks (three, each with the prompt, expected output, assertions and, for each assertion, the part of the prompt that asks for it).** An agent is given the **installed package only** (published packages, no KAAL repository, as the Owner allows once on npmjs; until then the packed tarball installed in an empty folder): 1. make a given invalid Skill valid by following the package, and show `kaal-guides verify skill` PASS; 2. given the failure line and answer of a red `verify skill` row, reproduce it locally and fix the Skill, never the check (the CHG14 teaching); 3. run `kaal-guides verify self` and report the outcome, the exit code and what UNKNOWN means for the reader (never reading UNKNOWN as PASS).
- **Arms.** Two, each stating what the pair could show (REQ10): the installed package with its `AGENTS.md` only, and the same with the Skill's guidance placed. N=1 per cell, exploratory; equal results are recorded as equal.
- **Pilot.** Each task has a reference solution written only from the prompt, scored the way the evaluator will score, in a fresh copy, and the counts recorded (`pilot/`).
- **Digests.** `kaal.digests` pins the content and the tarball integrity of the packed artifact at the DO; they are re-pinned in the evaluator's PR if the artifact has changed before the run, and the rc.0 release Test Case compares the pinned digest with the packed artifact the release states (CHG15). The definition names no model, runtime or evaluator.
- Adds REQ15's permanent Test Case TC64, which runs `verify eval` on RH1 and keeps the result UNKNOWN-for-missing-run or better, never FAIL.

## After the DO (not this Change; each needs the Owner's go)

1. Kai chooses the evaluator. The package thread raises an open eval DO PR on branch `eval/guides` (PDCA); the evaluator commits only `runs/<id>/` into it.
2. The package thread reviews the evidence and the CPO reviews it; adverse results are findings, not a failed verification.
3. The release record's gate (CHG15) requires `verify eval` PASS on a run bound to the packed rc.0 artifact.

## No block

The eval standard is on main (#4737), the published SHARES is adopted (CHG15) and `verify self` exists (CHG8). Status: not blocked.

## Test Case

TC63 (GAP1) reads the RH1 folder and runs the built `verify eval` on it; RED today (no `RH1`).

## Scope

GUIDES only. No eval run, evaluator choice, WIRE, ruleset or publication. Nothing is moved or deleted.
