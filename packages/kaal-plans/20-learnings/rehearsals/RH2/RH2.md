---
id: RH2
guid: e1be8993-01ea-4f76-8925-7ef1d8cf9118
---

This evaluates `@kaihacksai/kaal-plans` as a four-step escalation, BASS: Bare, Agents, Skill, Script.
It asks whether the package makes an agent better at planning, not only at filling in a structure: writing the planning content of a Change so that what it closes and what it waits on are found by anyone, and judging whether a plan may go ahead from observed evidence and never from a guess, in both directions: tasks 2 and 3 are the same prompt on a plan with a missing, failed or red prerequisite (not ready) and on a plan whose every prerequisite holds (ready), so always answering not ready earns no readiness credit.
Every task asks for one outcome, the same prompt in every arm; the result that matters is the scorer's judgement of what the agent left behind, per arm and task. RH1 (a stub from before the standard) stays as history.

## Evaluator

Install the packed tarball, never the repository: in an empty folder run `npm install <tarball>` with the tarball whose integrity equals `kaal.digests.tarball`, and rehash it before every installation. `kaal.digests.content` is the integrity of its content as PACKAGES' Pack states it; both were taken from Pick and Pack of `kaal-plans` at main. If the artifact differs from the pinned digests, stop and report to PLANS, which reconciles the pin separately: never re-pin the definition or the artifact. Before any run, `kaal-guides verify eval <this folder> --definition` must be PASS, which the consumer composes.

The task files and the pilot solutions sit under `fixtures/` because they hold deliberately incomplete and wrong planning content that the package's own conformance Cases must not scan.

The tasks are derived from the package's intent (`10-intent/intent.md`, INT1: that an agent can write planning content so that anyone sees what a plan closes and what it waits on, and that readiness is discovered from evidence, never tracked by hand). The intent is repository-side input and is never shown to the agent under test. Every cell is repeated `kaal.repeats` times and kept as `runs/<id>/<arm>/<task>/<k>/` with the agent's `work/` folder, so that the run can be rescored independently. Task 1 is an authoring task: its `quality` criteria (Q1 to Q3) are declared in `evals.json` before any run and are scored by a reader against their anchors, in addition to the scorer's assertions.

Each cell is a fresh session in its own work folder with a scrubbed environment that exposes no token. Isolation is not required and sub-agents are valid; when a lower arm is seen using what belongs to a higher arm, record it in that cell's grading evidence as a finding, state only what was observed, and infer no intent. The prompt is the same in every arm; what differs is only what the agent is given:

- `bare`: the task's files (`fixtures/files/<task>/`) only.
- `agents`: the task's files and the package's `AGENTS.md` in the work folder.
- `skill`: the task's files and `skills/kaal-plans/` placed; no package installed.
- `script`: the task's files and the installed package.

Score every cell with `node pilot/score.ts <task> <work folder> <tarball>` on a fresh copy of what the agent left; it needs nothing from the arm and never runs the agent's own tools. `node pilot/run-pilot.ts <tarball>` shows the reference solutions scoring every assertion and the wrong answers (a status, a solution and a dangling gap; every prerequisite declared GREEN, or a plan whose every prerequisite holds declared not ready) not doing so. Write `grading.json` from the scorer's result with the evidence you saw, and record which command the agent ran, if any, as evidence. Record the agent and runtime identity as far as it is exposed; where it is not, record UNKNOWN. Keep each agent's work folder with the run. Results go in `runs/<YYMMDD-NN>/` in the results PR and nowhere else, with `evals.json` as a byte-for-byte snapshot of this definition and its digest as `definition.digest` in `run.json`.
