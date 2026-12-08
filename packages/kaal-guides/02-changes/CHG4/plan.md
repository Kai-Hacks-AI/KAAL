# PLAN - A real LASER verify: is this Skill valid?

## Intent

GUIDES helps produce a valid Skill, so it also helps check that a Skill is valid, and nothing more. Today `kaal-guides verify` only runs the upstream format validator on a folder. This Change adds `kaal-guides verify skill <location>`: it compares the Skill in that one folder with the agentskills.io format and the KAAL LASER convention (which GUIDES owns, Owner 7 December) and returns a SHARES result. The command is what Engineering wires later, in its own Change and with the Owner's go, in the "KAAL guides" workflow at a Git hook, in CI and on a Cron.

## Current and target

Current: [CHG3](../CHG3/plan.md) makes `verify` return a `kaal-shares/result@1` line, but only for the upstream format check. Target: [REQ4](../../11-requirements/req4.md): the same command also applies the LASER rules and fails with one diagnostic per violated rule.

The rules are the ones the convention already states: no folder required or forbidden (only `SKILL.md` is required); evals follow the agentskills.io layout (`evals/evals.json` and `evals/files/`, every named file exists, nothing else in `evals/` because definitions ship and results do not); the Skill is self-contained (relative links in `SKILL.md` exist and stay inside the Skill folder). Diagnostic codes: `EVALS_INVALID`, `EVAL_FILE_MISSING`, `EVALS_LAYOUT`, `LINK_BROKEN`, `LINK_ESCAPES`. A location that does not exist is an ERROR execution. The rules are GUIDES' own; SHARES owns the result shape, exit codes and help.

## Location

`verify skill <location>` judges the folder it is given and nothing else, so the same Skill gives the same result wherever it sits: package source, the assembled `dist/`, `.kaal`, `.agents/skills`, `.claude/skills` or elsewhere. GUIDES neither discovers nor selects locations and keeps no declaration; which locations to check, and with what, is the consumer's business (Engineering, later the BOOTS registry). Judging the package as a whole is PACKAGES, which can consume this result as data; GUIDES imports nothing from PACKAGES and PACKAGES nothing from GUIDES.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | evals are not checked | TC13 |
| GAP2 | run results can sit inside `evals/` | TC14 |
| GAP3 | links are not checked | TC15 |
| GAP4 | the Skill does not mandate verification | TC18 |
| BLK1 | CHG3 is on main | TC16 |

Target Case TC12 verifies REQ4 through the public command with throwaway Skill folders: valid minimal, valid full, an unknown folder, six broken ones, a missing location, and the same Skill in two places. All are RED today except where the valid Skills already pass. TC16 reads a supplied Observer report and is UNKNOWN without one. The Cases that need a verdict on a real Skill read UNKNOWN where the upstream `agentskills` validator is not installed (an external prerequisite, never RED). Status: BLOCKED until BLK1 is GREEN.

**Amendment (Owner, 7 December): the Skill mandates it.** A check nobody is told to run has no meaning, so the guides Skill defines done. [REQ5](../../11-requirements/req5.md) states it and target Case TC17 verifies it by reading the Skill; TC18 is the gap Case (GAP4). Both are RED today. The usage is: authoring, the agent builds first (Pick) and verifies the assembled Skill in `dist`, never the source folder; packaging, `kaal-packages verify dist` calls the command; CI is hard through that; install is BOOTS, later. GUIDES keeps no runtime dependency on PACKAGES: the Skill only names that command. The DO adds a "Done" section to `SKILL.md`: done only on PASS, FAIL means fix and verify again, UNKNOWN and ERROR mean not done, the older `verify <skill-dir>` text is replaced and `references/skill-validity.md` is linked. The Skill changes, so its eval is run again; the result lives in the repo, not in the Skill. No wiring.

## DO

Add the rules to `verify skill` next to the upstream check, return one diagnostic per violation in the same result, and document the rules in the Skill's references. No new command beyond `verify skill`, no directory whitelist, no mandatory folder, no declaration, no wiring.

## Scope

The Skill folder only. The package as a whole, AGENTS.md and CLAUDE.md placement and what ships are PACKAGES. Independent of C2 (rehearsal layout and Skill digest).
