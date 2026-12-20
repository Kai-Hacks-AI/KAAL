# PLAN - The eval standard: tasks come from the capability's intent, and the guide teaches a good eval

## Intent

Kai (2026-12-11): the tasks given to Bare, Agents, Skill and Script must be based on what the capability's intent is, so that the test is a fair test of a hard task and not a random one. The intent is not delivered with the package to npmjs, so the eval cannot ask the package for it. Take the intent of a capability (maybe several intent files) from the repository and use it to create the evaluation. Therefore `kaal-guides` must give guidance on how to write a good evaluation, because ours are not good enough: RH1 tied at 9 of 9 in three arms (run 261211-01) because its tasks were what was easy to score, not what GUIDES promises.

The CPO direction on the ACT #4905 is folded in: quality criteria declared before the run, repeated cells, and the agents' work kept so that the run can be rescored independently. This Change makes all of it part of the eval standard ([REQ10](../../11-requirements/req10.md)) and of the guide the Skill ships, for every package (the other capabilities' eval PLANs follow it). It writes no eval, runs nothing, picks no evaluator and publishes nothing.

## What a task may be derived from

Kai (2026-12-11): every eval, and the **intent** is the source, because it is why the capability exists. **Requirements** may also be cited, but they are weaker: they say what exists. **Architecture, source or anything below is never a task source.** So a task cites at least one intent guid (`intent`, required) and may cite requirement guids (`requirements`, optional); a task that cites only requirements has no intent, and a task that cites architecture or source (any `architecture` or `source` field, or a guid that lives there) is FAIL `TASK_SOURCE`.

## Where intent lives

Each capability states its intent in `10-intent/` of the package (an `intent.md` with an `id` and a `guid` per intent). The folder is not in `files` of `package.json`, so it never ships: it is repository-side input to writing an eval, and it is never shown to the agent under test. Traceability lives only in the definition (`evals.json`): `kaal.tasks.<id>.intent` lists the intent guids the task exercises. An eval for a package outside this repository has no `10-intent/` to read, and the check says so (UNKNOWN), it does not pass.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-task-cites-intent.md) | Nothing ties a task to the capability's intent. | REQ10: every task cites at least one intent guid in `kaal.tasks.<id>.intent`; none is FAIL `TASK_INTENT_MISSING`, a value that is not a guid is FAIL `INTENT_INVALID`. Deterministic, in `verify eval --definition`. |
| [GAP2](gaps/GAP2-intent-resolves-and-is-covered.md) | Nothing checks what is cited. | REQ10: the guids are read from the nearest `10-intent/` above the eval folder. A cited guid found in none of its files is FAIL `INTENT_UNKNOWN`; no `10-intent/` found is UNKNOWN `INTENT_UNREADABLE`; an intent no task of the eval exercises is UNKNOWN `INTENT_UNCOVERED`, naming it (an eval may be legitimately partial, so it is reported, not failed). A cited requirement must resolve in `11-requirements/` (else FAIL `REQUIREMENT_UNKNOWN`); a citation of architecture or source is FAIL `TASK_SOURCE`. |
| [GAP3](gaps/GAP3-eval-repeats.md) | One cell per arm and task. | REQ10: `kaal.repeats`; an authoring eval needs at least 3 (FAIL `REPEATS_TOO_FEW`); a cell is `<arm>/<task>/<k>/`; a missing repeat is UNKNOWN naming it. (moved from CHG19 GAP1, unchanged) |
| [GAP4](gaps/GAP4-eval-quality-predeclared.md) | Assertions only. | REQ10: a task of `kind: authoring` declares `quality` criteria (id, text, scale, anchors) before any run, pinned by the definition digest; else FAIL `QUALITY_UNDECLARED`. (moved from CHG19 GAP2) |
| [GAP5](gaps/GAP5-eval-work-retained.md) | The agents' work is not kept. | REQ10: every cell of an authoring task keeps `work/`; its absence is UNKNOWN `RUN_WORK_MISSING`. (moved from CHG19 GAP3) |
| [GAP6](gaps/GAP6-guide-teaches-good-evals.md) | The guide teaches arms, outcome tasks, snapshot and latest run. | REQ10: `references/evaluating-skills.md` also teaches that tasks derive from the intent files and cite them, are hard and representative of what the capability promises, never trivial or random, never shown the intent; quality declared before the run; repeats; the work kept. |
| [GAP7](gaps/GAP7-guides-has-intent.md) | GUIDES has no `10-intent/`. | REQ15: GUIDES states its intent in `10-intent/intent.md`, each intent with an `id` and a `guid`; the folder is not in `files`. |

## What a citation shows, and what it does not

A cited intent establishes **traceability**: which promise a task is about. It does not show that the task is a meaningful, hard or representative test of that promise, and `INTENT_UNCOVERED` being absent does not show that the eval covers the capability well. The quality of the tasks stays a **qualitative review** (the package thread, the CPO and the Owner read the tasks against the intent before any run), and the guide (GAP6) says so.

## What the DO does

- **`eval-rules.ts` and the command** (GAP1 to GAP5): the definition rules (`intent`, `repeats`, `kind: authoring`, `quality`) and the run rules (repeat layout, `work/`), in `--definition` where the definition alone decides. The intent citation is mandatory for every task of every eval (GAP1). Only the optional fields are applied when the definition uses them: `requirements`, `repeats`, `kind: authoring` with its `quality`, and `work/`. A citation of a known architecture or source guid is `TASK_SOURCE` in whatever field it stands, `requirements` included, and never `REQUIREMENT_UNKNOWN`.
- **The guide** (GAP6) is rewritten for any package: the order is intent, then tasks that exercise it at a level where the arms can differ, then the criteria, then the pilot (a reference and a deliberately poor solution that the criteria tell apart), then the run.
- **GUIDES' intent** (GAP7) is drafted from what GUIDES promises (README, REQ1 to REQ16, the Skill) and goes to the Owner for the words; it is the input the next eval is derived from. The DO does not write the eval.
- **Fixtures** (`11-requirements/test-cases/fixtures/eval-folder.ts`): the default definition gains `intent` and its folder an intent file, so the existing eval Cases (TC43 and the rest) keep judging what they judged. That is a change to Cases' support by this PLAN.
- **RH1** (`evals.json`) is out of the standard from now on: its tasks cite no intent, so `verify eval RH1 --definition` is FAIL `TASK_INTENT_MISSING` once the DO lands. The DO does not edit RH1: its run 261211-01 stays as history and its ACT (#4905) stands. RH2 (CHG19) replaces it for GUIDES.

## Decision (Kai, 2026-12-11)

The rule applies to **every eval**, existing or new. RH1 becomes FAIL `TASK_INTENT_MISSING` on main until RH2 replaces it, and that is accepted. There is no opt-in marker.

## Relation to CHG19

CHG19 (#4911) is narrowed to RH2 itself (its GAP4), with a block on this Change on main. Its three standard gaps (repeats, predeclared quality, retained work) moved here with their Test Cases TC72 to TC74 unchanged.

## Test Cases

All were run against the main build before this PLAN was written. RED: TC72 (repeats, 2 tests), TC73 (quality, 2 tests), TC74 (work, 1 test), TC76 (GAP1, 4 tests), TC77 (GAP2, 7 tests), TC78 (the guide), TC79 (GUIDES' intent, its first test). GREEN already, kept as guards: the cases where nothing is wrong raise nothing, and `10-intent` is not in `files`. TC43 and its fixtures change as above in the DO.

## Not this Change

No eval is written or run, no evaluator chosen, no WIRE, no ruleset, no publication. `verify kaal-guides` stays red by design (TC46, TC47, TC55 UNKNOWN); TC71 is retired by CHG20 (#4915). Nothing is waived.

## No block

CHG17 and CHG18 are on main. Not blocked.

## Amendment 3: the intent field too (CPO note on #4919)

TC77 gains a test: a known architecture or source guid cited in the `intent` field is FAIL `TASK_SOURCE`, never `INTENT_UNKNOWN`. A guid that lives in architecture or source is a forbidden task source whichever field cites it. RED today (no such check).
