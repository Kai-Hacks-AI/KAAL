# DO - GUIDES CHG17: every eval climbs BASS (Bare, Agents, Skill, Script)

The DO is on the CHG17 PLAN (#4824) and its three amendments (#4831: REQ5 and TC17; #4840: REQ6, TC19 and the retired change Cases of CHG9; #4850: the three review findings below). It runs no eval, chooses no evaluator and wires nothing.

## What changed

- **`verify eval` (GAP1, GAP2, GAP6).** `kaal.arms` must be `bare`, `agents`, `skill`, `script` in this order, each with `gives` and `couldShow` (FAIL `ARMS_BASS`). `kaal.binaries` lists the commands the package ships, and a prompt or assertion naming one is FAIL `TASK_ROUTE`. `--definition` judges the definition alone and reads no `runs/`: PASS or FAIL. Without it the latest run is judged (highest `<YYMMDD-NN>`); it must hold a snapshot `evals.json` whose digest it records as `definition.digest` and which equals the current definition, otherwise UNKNOWN `RUN_DEFINITION_CHANGED`. An earlier run is not judged against the current definition, but a snapshot that contradicts its recorded digest is FAIL `RUN_SNAPSHOT`. A run made before this standard, with no digest, is attributed in the ACT of its run.
- **The Skill (GAP4).** `SKILL.md` stands on its own and names no command: what done means (a PASS on the prepared Skill in `dist`, UNKNOWN and ERROR are not done), the rules linked, and a last section that only points at `scripts/`. `scripts/AGENTS.md` (copied into the built Skill by the build) says which script serves which job and when; `kaal-guides help` now says, for each command, what it is for, when to use it and what its answer means. REQ5 and TC17 follow amendment 1, REQ6 and TC19 follow amendment 2.
- **The eval guide (GAP5)** `references/evaluating-skills.md` teaches BASS, outcome tasks, the two gates, the run snapshot and digest, the latest-run rule, and that a lower arm's use of what a higher arm has is recorded as a finding (isolation is optional).
- **RH1 (GAP3).** Four arms with what each gives; `kaal.binaries: ["kaal-guides"]`; the three tasks are outcome tasks (a valid Skill that keeps its name; a repaired Skill with the script and its evidence untouched and what was wrong said; a report on an installation whose self-check cannot run) with one prompt for all arms, and no prompt or assertion names a command. The scorer needs nothing from an arm: it installs the pinned tarball itself and judges the outcome. The marker's Evaluator chapter says what each arm is given, to keep the work folders, and where observed use of a higher arm is recorded.
- **Tests.** The shared eval fixture builds BASS definitions and follows each run's snapshot; TC43 is amended to BASS and carries the checks of the six retired CHG9 change Cases (TC38 to TC41, TC61, TC62), one for one: files and marker, piloted tasks, run setup, runs, unique ids, valid digests (CPO condition of amendment 2). The six Case files and their fixture are removed (`02-changes/CHG17/retired.md`).

## Review findings (Codex, on #4845)

Kai: a finding is not an order by itself. Each needs a Test Case that proves it, an owning capability and a now/later decision.

| Finding | Test Case (RED before the fix) | Owner | Decision |
| --- | --- | --- | --- |
| F1: a latest run with a digest but no snapshot was FAIL `RUN_SNAPSHOT`; REQ10 says UNKNOWN. | TC66, scenario "records a digest but holds no snapshot" | GUIDES | now |
| F2: a latest run on an older valid definition was still compared with the current pins and assertions (`RUN_DIGEST`, `RUN_GRADING`). | TC66, scenario "made under an older, valid definition" | GUIDES | now |
| F3: `--definition` still scanned `runs/` and failed on a binary artifact there. | TC70, scenario "ignores whatever a run folder holds" | GUIDES | now |

The scenarios came by PLAN amendment 3 (#4850) before the fix. The fix: `judgeSnapshot` returns whether the latest run is attributable to the current definition, and when it is not (no digest, no snapshot, another definition) only UNKNOWN `RUN_DEFINITION_CHANGED` is reported and the run is not compared further; a run that names another marker guid is still FAIL `RUN_DEFINITION` (TC43). An earlier run with no snapshot or a contradicting one stays FAIL. `--definition` does not enumerate `runs/` at all (CPO re-review; PLAN amendment 4, #4854: TC70 seals `runs/` and its folders and the check is PASS; it needs an unprivileged user, so it is skipped for a privileged one and was shown RED before and green after as user `nobody`). The pilot artifact was rebuilt from the fixed source and RH1 re-pinned to it.

## Pilot artifact

RH1's pinned digests are those of the artifact Pick and Pack made from this DO, not of rc.0: content `sha512-qazNtTM+…`, tarball `sha512-mFw8GpwE…`. The pilot passes on it (every reference solution 3 of 3; the tampered installation, the replaced check and the false report never score full). They must be re-pinned in the evaluator's PR to the rc.0 artifact, as the marker says.

## Verified

`verify eval RH1 --definition`: PASS. `verify eval RH1` (no run): UNKNOWN, only `RUN_MISSING`. Strict `tsc`, `test:source` 68 of 68, `test:changes` 64 passing, 0 failing, 4 todo (before amendment 3 and its fix, rerun below), `test:releases` empty. The first `test:changes` run failed once in CHG13 GAP1 ("several valid locations pass in one answer"), which passes alone and on the second run: the known rebuild race (fifth sighting), recorded, not established.

## For the SYNC

Main now holds run 261210-01 under RH1 and the ACT #4825. After this DO, `verify eval RH1` on main reads UNKNOWN `RUN_DEFINITION_CHANGED` until a BASS run exists, which is the intended state: the run is the gate before publishing. TC63 (CHG16 GAP1, "only RUN_MISSING") will need the same treatment as the retired Cases when the collector is synced with main.
