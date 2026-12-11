# PLAN - Every eval climbs BASS: Bare, Agents, Skill, Script

## Intent

Kai (2026-12-11): an eval is a four-step escalation, always. The arms are:

1. **Bare**: the prompt only. The agent is given nothing of the package.
2. **Agents**: the package's `AGENTS.md` in the right place (and nothing else of it).
3. **Skill**: one of the package's Skills **without** its binaries.
4. **Script**: the Skill **with** its binaries and libraries, i.e. the installed package.

GUIDES' own run `261210-01` (RH1, #4810) had two arms that were both at the Script step (the installed package with its `AGENTS.md`, and the same with the Skill placed), so it cannot show what any step adds, and both read 9 of 9. The eval standard ([REQ10](../../11-requirements/req10.md)) leaves arms free, so nothing stopped it. Kai adds: the step from Agents to Skill is simple, but at the Skill arm there are no binaries, so `SKILL.md` must stand on its own, written outside in, and name no command, and end only by pointing at the `scripts/` directory, which holds its own `AGENTS.md` with the instructions for the scripts, each script explaining itself through its own help. Today its body requires running `kaal-guides verify skill`. This Change moves the four steps into the standard and into GUIDES' own eval. It runs nothing and picks no evaluator.

## Two elements, two gates

An eval is an **eval definition** and an **eval run** (Kai, 2026-12-11).
1. The definition is needed **before the eval**: `kaal-guides verify eval <folder> --definition` must be PASS before anything is run (GAP1, GAP3, GAP6).
2. The run is needed **before publishing**: `kaal-guides verify eval <folder>` must be PASS on a run made under the current definition and bound to the packed artifact's digest (GAP2). The release record states which artifact; the release's Test Case compares the digests.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-arms-are-free.md) | `kaal.arms` is any list of two or more arms (or one), each saying what the pair could show. | [REQ10](../../11-requirements/req10.md): `kaal.arms` is exactly `bare`, `agents`, `skill`, `script`, in that order, each with `couldShow` and `gives` (what the agent receives). Any other set or order is FAIL `ARMS_BASS`. |
| [GAP2](gaps/GAP2-every-run-is-judged.md) | `verify eval` judges every run folder, so a run made under an older definition keeps the eval UNKNOWN or FAIL for ever; and a run does not say which definition it ran under. | REQ10: `verify eval` judges the **latest** run (highest `<YYMMDD-NN>`), which must be made under the current definition (snapshot `runs/<id>/evals.json`, digest in `run.json`), else UNKNOWN. Earlier runs stay attributable to their own definition (a recorded digest must match its snapshot, else FAIL) and are not judged against the current one. |
| [GAP3](gaps/GAP3-rh1-has-two-arms.md) | RH1 defines arms `A` and `B`, both at the Script step, and its prompts and assertions require running `kaal-guides` commands (task 2 names the command, task 3 asserts what the command prints). | [REQ15](../../11-requirements/req15.md): RH1 defines the four arms, and every task measures one outcome in all four: prompts and assertions state the outcome, never that a `kaal-guides` command was run. |
| [GAP4](gaps/GAP4-skill-names-few-scripts.md) | The body of `SKILL.md` requires a binary (`verify skill`); `scripts/` has no `AGENTS.md`; `help` gives one description line for all commands. | [REQ16](../../11-requirements/req16.md): `SKILL.md` stands on its own and names no command; its last section only points at `scripts/`; `scripts/AGENTS.md` says which script serves which job; each command's help says what it is for and when to use it. |
| [GAP5](gaps/GAP5-guide-teaches-old-arms.md) | The shipped eval guide teaches free arms; another package cannot follow the new standard from it. | REQ10: the guide teaches the four arms, outcome tasks, the run snapshot and digest and the latest-run rule, so any package thread can write and verify its own eval. |
| [GAP6](gaps/GAP6-definition-not-checkable-alone.md) | `verify eval` always reads the runs, so a definition with no run is UNKNOWN and cannot be a check of its own; nothing checks that a task states an outcome. | REQ10: `verify eval <location> --definition` judges the definition alone (files, digests, **BASS**, quotes, pilot, `TASK_ROUTE`: no prompt or assertion names a command listed in `kaal.binaries`); PASS or FAIL, reads no `runs/`. |

## What the DO does

- **`eval-rules.ts` and the command**: the `--definition` mode (GAP6), where Engineering can later wire it as a check with its own go; and the arm rule (GAP1) and the latest-run rule (GAP2). A run lacking a cell of any of the four arms is UNKNOWN (missing evidence), never PASS.
- **TC43 and its fixtures** change from arms `A`/`B` to the four arms (a Test Case change by this PLAN).
- **Outcome tasks.** RH1's three tasks are rewritten as outcomes the scorer checks with its own trusted installation, whatever route the agent took: a valid Skill that keeps its name; a repaired Skill with the check and its answer untouched, and what was wrong said in notes; a report on an installation whose own self-check cases are missing, saying that nothing was shown to work. The agent's route (which command it ran, if any) is recorded as evidence, not asserted.
- **RH1** (`evals.json`, `RH1.md`, `pilot/`): arms `bare` (prompt only; no package, no `AGENTS.md`), `agents` (the package's `AGENTS.md` placed, no Skill, no binaries), `skill` (`skills/kaal-guides` placed, its `scripts/` and the package's `dist` withheld) and `script` (the installed package: binaries and libraries). The scorer must score a cell with no installed command (a bare agent cannot run `kaal-guides`): the scorer's own trusted installation re-runs the check, as today, and a task the agent could not do honestly scores as not done. The pilot extends to four arms, with a negative pilot where it applies. Digests are re-pinned to the packed artifact at the run.
- **`SKILL.md`, `scripts/AGENTS.md` and `help`** (GAP4): rewrite `SKILL.md` outside in so it needs no binary and names no command, ending with a short pointer at `scripts/`; add `scripts/AGENTS.md` with the instructions for the scripts; make `help` explain each command (what for, when, what the answer means). The `skill` arm withholds the scripts, so there the pointer leads nowhere, by design.
- **The guide** (`references/evaluating-skills.md`) is rewritten for any package (GAP5): the four arms, outcome tasks, snapshot and digest, latest run. Every new publication is evaluated against this standard (Owner, 2026-12-11), so this Change is the gate; which result a release needs stays the release's gate.
- **Attribution.** The evaluator's run folder gets `evals.json` (the snapshot) and `definition.digest`; the eval fixtures (TC43) follow. Nothing in `runs/261210-01` is changed or moved: it stays as the pre-escalation record, attributed to its definition in the ACT (#4825) by commit and digest.

## Needs Kai's go (not this Change)

Re-running RH1 as four arms is a new run, `runs/<YYMMDD-NN>/`, made by the evaluator Kai chooses in an eval PR on `eval/guides`. This Change defines it; it does not run it.

## Decisions I took, to be confirmed

- An eval with other arms is FAIL (a contradiction with the standard), not UNKNOWN. Other packages' evals are judged only if their threads run `verify eval` on them; this Change does not touch other packages.
- `verify eval` judges the latest run. Earlier runs stay in git as history.

## Amendment 1: REQ5 and TC17

The DO found that [REQ5](../../11-requirements/req5.md) and its Test Case TC17 require `SKILL.md` to name `kaal-guides verify skill` and `kaal-packages verify dist`, which REQ16 rules out. REQ5 keeps what done means in `SKILL.md` (a PASS on the prepared Skill in `dist`, UNKNOWN is not done, the rules linked, the same check in CI) and moves the two commands to `scripts/AGENTS.md`. TC17 reads both files. TC17 is RED today (no `scripts/AGENTS.md`). TC18 (the `## Done` section) is unchanged.

## Amendment 2: REQ6, TC19 and CHG9's change Cases

The DO found two more conflicts. [REQ6](../../11-requirements/req6.md) and TC19 allow only TypeScript in `scripts/`; REQ16 puts `scripts/AGENTS.md` there. REQ6 now allows the scripts' `AGENTS.md`, and TC19 allows it and asserts it exists (RED today). And the six gap Cases of the closed CHG9 (TC38 to TC41, TC61, TC62) test the first standard's two arms with their own fixture, which the amended REQ10 contradicts; TC43 verifies REQ10 and carries the same checks, so they are retired as a change Case dies with its Change ([retired.md](retired.md); the DO removes them).

## Amendment 3: three findings of the review of the DO (#4845)

Codex reviewed the DO and left three findings. Kai (2026-12-11): a finding is not an order by itself; each needs a Test Case that proves it, an owning capability, and a decision to do it now or later. All three are GUIDES' own (the eval standard, REQ10) and are done now, in the DO, because each is a defect against REQ10 as written, found in the code this Change adds.

| Finding | Proof (RED today) | Owner | When |
| --- | --- | --- | --- |
| F1: a latest run that records `definition.digest` but holds no snapshot is FAIL `RUN_SNAPSHOT`; REQ10 says missing snapshot is UNKNOWN `RUN_DEFINITION_CHANGED`. | TC66, new scenario: result UNKNOWN, exit 2, codes exactly `RUN_DEFINITION_CHANGED`. | GUIDES | now |
| F2: a latest run with a valid snapshot of an older definition is still compared with the current pins and assertions, adding `RUN_DIGEST` or `RUN_GRADING` (the CLI reports FAIL). REQ10: such a run is not judged against the current definition; the answer is UNKNOWN. | TC66, new scenario: current definition repinned, run on the older snapshot: UNKNOWN, exit 2, codes exactly `RUN_DEFINITION_CHANGED`. | GUIDES | now |
| F3: `--definition` still scans every file under `runs/`, so a binary artifact there fails a valid definition (`BINARY_IN_DEFINITION`). REQ10: it reads no `runs/` folder. | TC70, new scenario: a binary file under `runs/` leaves a valid definition PASS. | GUIDES | now |

REQ10 and the other Test Cases are unchanged; an earlier run whose snapshot is missing or contradicts its digest stays as REQ10 says.

## Amendment 4: `--definition` does not enumerate `runs/` (CPO re-review of the DO, #4845)

Finding F3 (amendment 3) is fixed only in part: the binary scan skips `runs/` files after listing them, so a `runs/` folder the check cannot read still breaks the definition check. The CPO asks that `runs/` is excluded before the recursive listing, with a regression that shows no traversal, not only that a binary is ignored. Owner GUIDES, decision now (the same defect, F3, against REQ10: "reads no `runs/` folder"). TC70 gets one scenario: with `runs/` and the run folders under it sealed (mode 000), the definition check is PASS. It needs an unprivileged user (a privileged one reads any folder), which CI is; elsewhere the scenario is skipped, never passed. REQ10 and the other Test Cases are unchanged.

## No block

The eval standard is on main (CHG9) and RH1 exists (CHG16). Not blocked.

## Test Cases

TC65 (GAP1), TC66 (GAP2), TC67 (GAP3), TC68 (GAP4), TC69 (GAP5) and TC70 (GAP6) are RED today.

## Scope

GUIDES only. No eval run, evaluator choice, WIRE, ruleset or publication.
