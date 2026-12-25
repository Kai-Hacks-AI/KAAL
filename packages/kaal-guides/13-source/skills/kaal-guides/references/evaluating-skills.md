# Evaluating a skill

Use the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Define a realistic prompt, expected output, fixtures and assertions for each task, and use a clear behaviour in the task's name. GUIDES defines the eval and its evidence format; whoever the owner chooses runs it. The definition names no model, no runtime and no evaluator, and holds no binary.

## The eval folder

An eval is one folder with two files, `evals.json` and a short marker `<id>.md`, plus `pilot/` and `runs/`. The package's REQ10 states the standard and `kaal-guides verify eval <location>` judges it. An eval is two elements with two gates: the **definition** must pass `verify eval <location> --definition` before any run is made, and the **run** must pass `verify eval <location>`, bound to the digest of the packed artifact, before the package is published. The definition check reads no run and is PASS or FAIL; it works for any package.

- `evals.json` is the agentskills.io core (`evals` with `prompt`, `expected_output`, `files`, `assertions`) and carries the run setup under `kaal`: `digests` (pinned, rehashed before every installation), `arms` (BASS, below), `binaries` (the commands the package ships, which no task may name), `expectedUnknown`, and per task `intent` (the intent guids it exercises), `asks` (for each assertion, the text of the prompt that asks for it) and `pilot`; optionally `repeats`, and per task `requirements`, `kind: authoring` and `quality`.
- The marker has `id` and `guid` frontmatter, a few plain lines for people (what is evaluated, why, which result matters) and one `Evaluator` chapter (the digest gate, when to record UNKNOWN). Runs point back at its guid.

## A good eval starts from the intent

A task is not what is easy to score. It is derived from **why the capability exists**: the capability's intent, kept in `10-intent/` of its package in the repository (an `intent.md` with an `id` and a `guid` per intent). The intent does not ship with the package (it is not in `files`), so it is repository-side input to writing an eval and it is never shown to the agent under test. Requirements (what exists) may be cited too, but they are weaker; architecture, source or anything below is never a task source (FAIL `TASK_SOURCE`).

1. Read the intent files and list what the capability promises.
2. For each promise write a **hard** task: realistic, with a real consequence, at a level where the four arms can differ. A task that every arm passes shows nothing about what the package adds; a task made up at random shows nothing about the capability.
3. Cite the intent each task exercises in `kaal.tasks.<id>.intent` (guids; required for every task). `verify eval --definition` reads the nearest `10-intent/` above the eval folder: an unknown guid is FAIL `INTENT_UNKNOWN`, an intent no task exercises is UNKNOWN `INTENT_UNCOVERED` (an eval may be partial, so it is said, not failed). Requirements go in `requirements`, never `architecture` or `source`.
4. **Declare the quality before the run.** A task that makes an artifact (`kind: authoring`) declares its `quality` criteria in the definition, each with an `id`, a `text`, a `scale` and `anchors` that say what the scores look like (`QUALITY_UNDECLARED` otherwise), so that the definition digest pins them and no one picks the yardstick after seeing the result. Prefer a blind second grader.
5. **Repeat.** A single run of an agent is an anecdote. `kaal.repeats` repeats every cell; an authoring eval needs at least 3 (`REPEATS_TOO_FEW`), and a cell is then `<arm>/<task>/<k>/`.
6. **Keep the work.** The agents' work stays under each cell's `work/` (missing is UNKNOWN `RUN_WORK_MISSING`), so that the result can be rescored independently. No binary goes in git.
7. Pilot with a reference solution and a deliberately poor one: the criteria must tell them apart.

A citation is **traceability**, not proof. It says which promise a task is about; it does not show that the task is hard, fair or representative. The tasks stay under **qualitative** review against the intent (the package thread, the CPO and the Owner read them before any run), and no run is made until that review is done.

## The four arms: BASS

Every eval climbs the same four arms, in this order, with the same prompt and the same outcome criteria and progressively enabled support. Each says what the agent receives (`gives`) and what the step from the previous arm could show (`couldShow`):

1. `bare`: the prompt only; nothing of the package.
2. `agents`: the package's `AGENTS.md` in the right place, and nothing else of it.
3. `skill`: one of the package's Skills without its binaries.
4. `script`: the Skill with its binaries and libraries, i.e. the installed package.

Isolation of the environment is not required and an evaluation by sub-agents is valid; isolation only raises confidence. When a lower arm is observed using what belongs to a higher arm (an agent at `skill` running a package command, one at `bare` reading `AGENTS.md`), record it in the grading evidence as a finding: it weakens what can be said of the lower arm and of the advantage between arms, not the quality shown by `script`. State what was observed; infer no intent.

## Writing a task

A task states one outcome that the same prompt asks for in all four arms, never the route: its prompt and assertions name no command of the package (`kaal.binaries`), because at `bare`, `agents` and `skill` there is none, and requiring one would decide the result in advance. The scorer re-checks the outcome with its own trusted installation, whatever the agent used; the route the agent took is evidence, not an assertion.

Every assertion must be reachable from the prompt: if the scorer checks a property, the prompt asks for it. The scorer re-runs what the agent leaves behind in a fresh copy, so a task leaves one self-contained, re-runnable artifact; never ask to "edit and run again". A script that needs fixtures creates them itself, and the prompt says whether it may use the platform for that. The prompt and the scorer's permissions never contradict each other. Pilot every task before its PLAN merges: write a reference solution only from the prompt, score it in a fresh copy the way the evaluator will, and record the counts.

## Running and recording

Run the same task in fresh sessions per arm with the same inputs, model settings and tools, each in its own work area, with a scrubbed environment that does not expose `GITHUB_TOKEN`. Record per run the agent and fresh session identity, model and settings, runtime and tools as far as the runtime exposes them, and say what it did not expose; accept that, never infer it. Pin the digest of the exact content evaluated in `evals.json` and record the digest values observed in the run.

Results sit in `runs/<YYMMDD-NN>/`: `evals.json` (a byte-for-byte snapshot of the definition the run was made under), `run.json` (definition guid, `definition.digest`, the SRI sha512 of that snapshot, observed digests, `complete`), `benchmark.json` (counts per arm, equal results included) and, for each arm and task, `<arm>/<task id>/grading.json` (the task's assertions with `passed` and evidence, and a summary that reconciles) and `timing.json`. Use these agentskills.io file names and no others. A folder may hold several runs: the latest run (the highest `<YYMMDD-NN>`) is the one judged, and it must have been made under the current `evals.json`, otherwise it is UNKNOWN (`RUN_DEFINITION_CHANGED`: the current definition has not been run). An earlier run is history: it stays attributable to its own definition by its snapshot, and a snapshot that contradicts the recorded digest is FAIL. Missing or empty evidence, an incomplete run and no run are UNKNOWN; a contradiction (a digest that differs from the pinned one, another definition guid, counts that do not reconcile) is FAIL. `verify eval` PASS means the structure and the consistency of the evidence conform, not that the evaluator's scoring or conclusions are right; adverse outcomes still pass.

## Choosing the repetition strategy

The repeat count follows what the evaluation is meant to show. A default is what the instrument asks without a declaration; a minimum is the least that still supports the claim. More tasks, repeats or harnesses are justified follow-up designs for a stronger claim, never automatic multipliers.

| Scenario | Recommended design | Default | Minimum |
| --- | --- | --- | --- |
| Exploratory BASS: does each increment of guidance help on one representative task | One task, one harness, one fresh run per arm (Bare, Agents, Skill, Script); an arm equivalent to an earlier one may be left out with its reason | 1 run per arm | Declared `kaal.exploratory` (question, limits, basis); never a qualification |
| Harness portability | One fresh run per task and arm on each selected harness; each harness is its own run folder | 1 per harness | The harnesses the claim names |
| Deterministic validation | Meaningful distinct inputs and boundaries, not repeated identical inputs | Distinct cases | Each rule and boundary once, with positive and negative controls |
| Behavioural consistency | Several independent sessions of the same cell | 3 repeats for an authoring task | 3, unless `kaal.targeted` narrows a passed earlier evaluation |
| Statistical benchmarking | A justified sample size and analysis, stated before the run | The justified size | The size the analysis needs |

An exploratory evaluation declares itself in `kaal.exploratory`: `question` (what it observes), `limits` (what it does not claim), `basis` (why its repeat count is justified) and, only where an arm was not executed because it is equivalent to an earlier executed arm, `equivalent: [{ arm, to, reason }]`. Each arm is listed once, `bare` is never left out, and `to` names an arm that is executed, so no chain. A declared equivalent arm has no cell and counts for nothing; results recorded for it are FAIL `EQUIVALENT_ARM_HAS_RESULTS`. The verdict carries the note `EXPLORATORY_NOT_QUALIFYING`: a PASS means only that the definition and the evidence are structurally consistent. It is not a qualification, supports no claim of statistical generalisation and must not be read as one. It does not combine with `kaal.targeted`, and it changes nothing for a definition that does not declare it.

GUIDES raises the eval definition PR (collector branch `kaal/eval/<name>`, for example `kaal/eval/guides`); the evaluator raises only a results PR that touches `runs/<id>/`. Records under `20-learning/rehearsal/` made before this standard (with `definition.json` and `with_skill`/`without_skill`) are history and stay as they are. Eval definitions and run evidence stay in the source repository, never in the deployed Skill.
