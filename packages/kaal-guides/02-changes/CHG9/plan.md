# PLAN - The GUIDES eval standard: two files, piloted tasks, checked runs

## Intent

One shared change for everything the first real eval taught us (HOSTS RH1, run 261208-01). An eval gets a smaller shape (two files instead of three), a task is proven solvable before it is used (the faults F1 to F3 of RH1 were faults of the task definition, not of the package), and the standard is checkable by a command instead of by habit. From now on GUIDES raises the eval PR itself, with the definition and the pilot. The evaluator, whichever Kai chooses, only runs it and raises the results PR.

## Current and target

Current: the shape of an eval is whatever the last one did. GUIDES' own records are `definition.json`, `benchmark.json`, `run.json` and `grading.json` per cell, with no marker; HOSTS RH1 added `RH1.md`, `evals.json`, `run-spec.json` and scripts. Nothing says a task was ever solved before it was run, nothing checks that an assertion is reachable from its prompt, and a missing run is simply absent.

Target ([REQ10](../../11-requirements/req10.md)):

- Two files. `evals.json` is the agentskills.io core plus a `kaal` object (digests, arms with `couldShow`, `expectedUnknown`, per task `asks` and `pilot`). `<id>.md` is the marker: `id` and `guid` frontmatter, a few plain lines for people, then one `Evaluator` chapter. RH1's `run-spec.json` is folded into `evals.json`.
- A task is piloted before its PLAN merges: a reference solution written only from the prompt, scored in a fresh copy the way the evaluator scores, all assertions passing, counts recorded. This is the main fix for F1 to F3. Its rules for the task author, from RH1: every assertion is asked for by the prompt (F1: a bare PASS without counts was never requested); score by re-running what the agent leaves in a fresh copy, so the task leaves one self-contained, re-runnable artifact and never asks to "edit and run again" (F3); a script that needs fixtures creates them itself and the prompt says whether it may use the platform for that, and the prompt and the scorer's permissions never contradict each other (F2). The pilot finds the cases a reading would miss. N=1 with equal arms shows no guidance effect, so each pair of arms says what it could show or one arm is dropped.
- The gates that worked in RH1 stay: digests pinned and rehashed before every installation, self-test counts pinned (not exit status), a results-only evidence PR, the definition pinned by merge commit and file hashes.
- `kaal-guides verify eval <location>` judges the folder: a SHARES result with the marker's `id` and `guid` in `detail`. Definition faults are FAIL. A run is judged for its evidence, not for `complete: true`: each expected cell (every arm of `kaal.arms` for every task) needs a non-empty `grading.json` and `timing.json`, the run a non-empty `benchmark.json`, the grading must list exactly the task's assertions with counts that reconcile (and the benchmark with the gradings), and the digests the run records must equal the ones pinned in `evals.json` (a self-declared `MATCH` is not identity). Missing or empty evidence, an incomplete run and no run are UNKNOWN; a contradiction (digest differs, other definition guid, counts that do not reconcile, a grading for other assertions, a foreign result file name) is FAIL. Structurally valid adverse outcomes still PASS. A Case that verifies the marker's guid therefore reads RED or UNKNOWN when the run is missing. PASS means structural conformity to the standard, including completeness and consistency of the evidence; it is not an endorsement of the evaluator's scoring, interpretation, conclusions or product verdict, which stay challengeable. A structurally conforming run with adverse findings (failed assertions, FAIL cells) still passes; `verify eval` never reads a grade as a verdict on the package.
- The eval is run by whoever the owner chooses; nothing here names an evaluator, a model or a runtime. What a hosted runtime cannot do is stated in the run record (accepted, never inferred).
- Branch name for the eval definition PR (decided by the Owner): `kaal/eval/<name>`, for example `kaal/eval/guides` (Owner, 8 December: a collector branch under `kaal/`, superseding `eval/<package>`). The definition PR is raised by GUIDES; the evaluator's PR touches only `runs/<id>/`.

## Gaps

| Id | What | Case |
|---|---|---|
| GAP1 | the shape is not two files and a marker | TC38 |
| GAP2 | tasks are not piloted and assertions need not be asked for | TC39 |
| GAP3 | the run setup is not part of the definition | TC40 |
| GAP4 | runs are not checked against the definition, cell by cell | TC41 |

The Cases drive the built `kaal-guides verify eval` against eval folders they build themselves, so all four are RED today (the command does not exist). No block: the Cases are TypeScript on the CHG5 collector, and the command is added by this Change.

## DO

Add `verify eval` to the command and its rules (one place for the rules, like `verify skill`), rewrite the Skill's evaluating reference to the new standard (no `definition.json`, no `with_skill`/`without_skill` layout; the older records under `20-learning/rehearsal/` are history and say so) with the author rules above, and move this Change's Cases into permanent requirement Cases. Existing records under `20-learning/rehearsal/` are history and are not rewritten; T1 keeps reading its retained fixture. No new eval is run and none is authorised by this PLAN. Defining GUIDES' own eval for its packed artifact (the owed eval step) is a separate Change, raised by GUIDES with its pilot.

## Scope

The standard and its check. Running an eval is the evaluator's; REVIEWS owns running as a capability. HOSTS' RH1 stays as it is and is converted by HOSTS when it next touches it. The package defects RH1 found (F4: `.d.ts`, README shapes, AGENTS.md pointer) are a HOSTS rc.1 item, not GUIDES.

## Amendment 2 - ids are unique and digests are digests (Owner review of the promotion, 2026-12-10)

The Owner reproduced two false PASSes of `verify eval`, and asked for narrow Test Cases:

1. Two tasks with distinct prompts but the same id reuse one grading and timing cell per arm, and the benchmark counts that cell twice. With distinct ids the same missing cells come back UNKNOWN. Target: task ids and arm ids are non-empty and unique; a blank id is `ID_INVALID`, a repeated id is `ID_DUPLICATE`, both FAIL. [GAP5](gaps/GAP5-ids-are-not-unique.md), Test Case TC61.
2. A literal `MATCH` in both the pinned and the observed digest passes the equality check and identifies no artifact. Target: a digest is validated for its format before the two values are compared: an algorithm (`sha256`, `sha384` or `sha512`) and an encoded value of that algorithm's exact length (SRI base64 `sha512-...==`, or hex `sha256:...`). A value that is not one is `DIGEST_INVALID`, FAIL, in the definition and in a run, even when both fields agree, and it is reported as malformed, not as a mismatch. [GAP6](gaps/GAP6-digest-is-not-checked.md), Test Case TC62.

REQ10's text changes accordingly (guid unchanged). This is structural: no agent eval is rerun. The existing Test Cases (TC38 to TC41, TC43) used placeholder digests (`sha256:aaa`); the DO replaces them with real-form values, since the standard now rejects the placeholder. The DO moves TC61 and TC62 into the permanent TC43 and removes the gap files with the ACT.
