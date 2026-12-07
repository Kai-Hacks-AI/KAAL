# PLAN - A real LASER verify: is this Skill valid?

## Intent

The Owner asked for GUIDES first, "so we know the Skill is valid", then PACKAGES, "so we know the package is valid", in two dimensions: what is in `dist/` and the total. GUIDES owns the LASER convention on top of agentskills.io (Owner, 7 December). Today `kaal-guides verify` only runs the upstream format validator on a folder. This Change adds `kaal-guides verify skill <target>`, which says whether a Skill is valid by the agentskills.io format and the KAAL LASER rules, and return a SHARES result. The command is what Engineering wires later; that WIRE needs the Owner's separate go.

## Current and target

Current: [CHG3](../CHG3/plan.md) makes `verify` return a `kaal-shares/result@1` line, but only for the upstream format check. Target: [REQ4](../../11-requirements/req4.md): the same command also applies the LASER rules and fails with one diagnostic per violated rule.

The rules are the ones the convention already states: no folder required or forbidden (only `SKILL.md` is required); evals follow the agentskills.io layout (`evals/evals.json` and `evals/files/`, every named file exists, nothing else in `evals/` because definitions ship and results do not); the Skill is self-contained (relative links in `SKILL.md` exist and stay inside the Skill folder). Diagnostic codes: `EVALS_INVALID`, `EVAL_FILE_MISSING`, `EVALS_LAYOUT`, `LINK_BROKEN`, `LINK_ESCAPES`. The rules are GUIDES' own; SHARES owns the result shape, exit codes and help.

## The pointer

The workflow is "KAAL guides" and its job is `verify skill <target>`. `<target>` is a pointer, so no workflow, hook or cron carries a hard-coded folder: moving a Skill changes only the consumer's declaration. Resolution: an existing directory is used as given; otherwise `<target>` is a name looked up in `.kaal/guides.json` (`{"skills": {"<name>": "<folder>"}}`, relative to where the command runs). An unresolved pointer is an ERROR execution (`TARGET_UNRESOLVED`), never PASS or FAIL. `kaal-guides verify <skill-dir>` from CHG3 stays valid as the same question about a folder (REQ3 and TC7 are unchanged). **Location-agnostic.** The same Skill can sit in the package source, the assembled `dist/`, `.kaal`, `engineering/`, `.agents/skills`, `.claude/skills` or elsewhere. The declaration lists a name's locations (`{"skills": {"<name>": {"<label>": "<folder>"}}}`, or a single folder as a string). `<name>@<label>` verifies one instance; a bare `<name>` verifies every declared instance and fails if any fails, naming the location in each diagnostic. No rule depends on where a Skill sits, and TC12 shows one Skill verifying identically in five places. GUIDES does not discover locations: that is BOOTS' registry and the consumer's choice; it resolves only the pointer it is given.

The declaration's location and shape are the open item shared with PACKAGES' proposed declaration; GUIDES uses this minimal form until that is agreed.

## Wiring without paths

The "KAAL guides" workflow carries no folder. A first job runs `kaal-guides list skills [--label <label>]...`, which reads the consumer's declaration and prints one `<name>@<label>` per line (its result line repeats them in `detail.targets`); those pairs feed a matrix of `verify skill <name>@<label>` jobs, and an aggregator `verify skills [--label <label>]...` gives the one check that stays stable when Skills or locations change. Selecting by label names no path: a pull-request step checks `source` and `dist`, a cron step checks the installed copies (`.kaal`, `.agents`, `.claude`), a Git hook checks what is staged. Nothing selected is UNKNOWN, never green; no declaration is an ERROR. This Change supplies the commands; wiring them is Engineering's, each WIRE needing the Owner's go.

## Two dimensions

`verify` judges the folder it is given and knows nothing about `dist/` or packages. A consumer asks the same question twice: of the Skill in its source, and of the Skill assembled for distribution. Judging the package as a whole (manifest, bin, what ships) belongs to PACKAGES, which consumes this result as data (`kaal-shares/result@1`, `outcome` PASS, FAIL or UNKNOWN). GUIDES imports nothing from PACKAGES and PACKAGES imports nothing from GUIDES.

## Stations

The same command runs at every station, and the answer is the same everywhere: `kaal-guides verify skill <target>` at a Git hook, in CI and on a Cron. GUIDES supplies the command and its Cases; the job is `verify skill <target>` with a pointer as above. Which station runs it, on which Skill folders and what a result blocks is the consumer's composition, owned by Engineering; each wiring is a separate WIRE and needs the Owner's go. This PLAN wires nothing. The workflow is named "KAAL guides" (Owner, 7 December: each capability has its own workflow set). GUIDES names it here and edits no workflow.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | evals are not checked | TC13 |
| GAP2 | run results can sit inside `evals/` | TC14 |
| GAP3 | links are not checked | TC15 |
| GAP4 | no way to list or select declared Skills, no aggregate | TC17 |
| BLK1 | CHG3 is on main | TC16 |

Target Case TC12 verifies REQ4 through the public command with throwaway Skill folders (valid minimal, valid full, an unknown folder, six broken ones). All are RED today except where noted; the valid-Skill test already passes and the broken ones fail. TC16 reads a supplied Observer report and is UNKNOWN without one. The Cases that need a verdict on a real Skill read UNKNOWN where the upstream `agentskills` validator is not installed (an external prerequisite, never RED). Status: BLOCKED until BLK1 is GREEN.

## DO

Add the rules to `verify` next to the upstream check, return one diagnostic per violation in the same result, and document the rules in the Skill's references (the LASER convention text). Commands added: `verify skill`, `verify skills` and `list skills`; no directory whitelist, no mandatory folder. A rule declaration shared with PACKAGES (a standard file the Cases read) is open: GUIDES takes no position until PACKAGES' PLAN lands. The CI wiring of this command is Engineering's separate Change.

## Scope

The Skill folder only. The package as a whole, AGENTS.md and CLAUDE.md placement and what ships are PACKAGES. This is also independent of C2 (rehearsal layout and Skill digest).
