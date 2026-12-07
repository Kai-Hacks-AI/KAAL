# PLAN - A real LASER verify: is this Skill valid?

## Intent

The Owner asked for GUIDES first, "so we know the Skill is valid", then PACKAGES, "so we know the package is valid", in two dimensions: what is in `dist/` and the total. GUIDES owns the LASER convention on top of agentskills.io (Owner, 7 December). Today `kaal-guides verify` only runs the upstream format validator. This Change makes it say whether a Skill folder is valid by the agentskills.io format and the KAAL LASER rules, and return a SHARES result. The command is what Engineering wires later; that WIRE needs the Owner's separate go.

## Current and target

Current: [CHG3](../CHG3/plan.md) makes `verify` return a `kaal-shares/result@1` line, but only for the upstream format check. Target: [REQ4](../../11-requirements/req4.md): the same command also applies the LASER rules and fails with one diagnostic per violated rule.

The rules are the ones the convention already states: no folder required or forbidden (only `SKILL.md` is required); evals follow the agentskills.io layout (`evals/evals.json` and `evals/files/`, every named file exists, nothing else in `evals/` because definitions ship and results do not); the Skill is self-contained (relative links in `SKILL.md` exist and stay inside the Skill folder). Diagnostic codes: `EVALS_INVALID`, `EVAL_FILE_MISSING`, `EVALS_LAYOUT`, `LINK_BROKEN`, `LINK_ESCAPES`. The rules are GUIDES' own; SHARES owns the result shape, exit codes and help.

## Two dimensions

`verify` judges the folder it is given and knows nothing about `dist/` or packages. A consumer asks the same question twice: of the Skill in its source, and of the Skill assembled for distribution. Judging the package as a whole (manifest, bin, what ships) belongs to PACKAGES, which consumes this result as data (`kaal-shares/result@1`, `outcome` PASS, FAIL or UNKNOWN). GUIDES imports nothing from PACKAGES and PACKAGES imports nothing from GUIDES.

## Stations

The same command runs at every station, and the answer is the same everywhere: `kaal-guides verify <skill-dir>` at a Git hook, in CI and on a Cron. GUIDES supplies the command and its Cases. Which station runs it, on which Skill folders and what a result blocks is the consumer's composition, owned by Engineering; each wiring is a separate WIRE and needs the Owner's go. This PLAN wires nothing. The workflow and check name is open: the Owner proposed "KAAL guides", but the standing rule allows only the four CI prefixes (KAAL Engineering, tests, controls, guards), and a fifth awaits the Owner's confirmation. GUIDES neither picks a name nor edits a workflow.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | evals are not checked | TC13 |
| GAP2 | run results can sit inside `evals/` | TC14 |
| GAP3 | links are not checked | TC15 |
| BLK1 | CHG3 is on main | TC16 |

Target Case TC12 verifies REQ4 through the public command with throwaway Skill folders (valid minimal, valid full, an unknown folder, six broken ones). All are RED today except where noted; the valid-Skill test already passes and the broken ones fail. TC16 reads a supplied Observer report and is UNKNOWN without one. The Cases that need a verdict on a real Skill read UNKNOWN where the upstream `agentskills` validator is not installed (an external prerequisite, never RED). Status: BLOCKED until BLK1 is GREEN.

## DO

Add the rules to `verify` next to the upstream check, return one diagnostic per violation in the same result, and document the rules in the Skill's references (the LASER convention text). No new command, no directory whitelist, no mandatory folder. A rule declaration shared with PACKAGES (a standard file the Cases read) is open: GUIDES takes no position until PACKAGES' PLAN lands. The CI wiring of this command is Engineering's separate Change.

## Scope

The Skill folder only. The package as a whole, AGENTS.md and CLAUDE.md placement and what ships are PACKAGES. This is also independent of C2 (rehearsal layout and Skill digest).
