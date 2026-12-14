---
id: RH1
guid: 6c9e1f3a-b205-4d7e-8a41-c3d0e57f9b82
---

This evaluates `@kaihacksai/kaal-tests` as a four-step escalation, BASS: Bare, Agents, Skill, Script. It asks whether the package makes an agent better at the three things its intent names (INT1 to INT3): testing well, tracing what a test verifies, and telling a successful verification from an incomplete or failed execution. It defines the eval; it runs nothing, and RH0 (the informal baseline before the standard) and its runs stay as history.

## Evaluator

Install the packed tarball, never the repository: in an empty folder run `npm install <tarball>` with the tarball whose integrity equals `kaal.digests.tarball`, and rehash it before every installation. `kaal.digests.content` is the integrity of its content as PACKAGES' Pack states them; both were taken from Pick and Pack of `kaal-tests` at main, and the packed artifact carries the declared licence (`kaal.licence`, MIT): a missing or changed licence in the artifact makes the run UNKNOWN. If the artifact differs from the pinned digests, stop and report to TESTS, which reconciles the pin separately: never re-pin the definition or the artifact. Before any run, `kaal-guides verify eval <this folder> --definition` must be PASS, which the consumer composes (TESTS does not import GUIDES). Every task is carried out against the packed, installed product, never the source tree.

The tasks are derived from the package's intent (`10-intent/intent.md`, INT1 to INT3, as the Owner agreed them). The intent is repository-side input and is never shown to the agent under test. Every cell is repeated `kaal.repeats` times and kept as `runs/<YYMMDD-NN>/<arm>/<task>/<k>/` with the agent's `work/` folder, so that the run can be rescored independently. Task 3 is an authoring task: its `quality` criteria (Q1, Q2) are declared in `evals.json` before any run and are scored by a reader against their anchors, in addition to the scorer's assertions. The scorer runs the agent's Case against the conforming implementation (it must be GREEN) and against each defective one in `fixtures/3/` (each must be RED, by an assertion); the fixtures are never shown to the agent.

Each cell is a fresh session in its own work folder with a scrubbed environment that exposes no token. The prompt is the same in every arm; what differs is only what the agent is given:

- `bare`: the task's files (`files/<task>/`) only.
- `agents`: the task's files and the package's `AGENTS.md` in the work folder.
- `skill`: the task's files and `skills/kaal-tests/` placed without its `scripts/`; no package installed.
- `script`: the task's files and the installed package.

Score every cell with `node pilot/score.ts <task> <work folder> <tarball>` (Node 24) on a fresh copy of what the agent left; it needs nothing from the arm. `node pilot/run-pilot.ts <tarball>` shows the reference solutions scoring every assertion and the poor ones (misread outcomes, every Case called conforming, a Case that only checks the function exists, a missing arm read as GREEN) not doing so. When a lower arm is seen using what belongs to a higher arm, record it in that cell's grading evidence as a finding and infer no intent. Record the agent and runtime identity as far as it is exposed; where it is not, record UNKNOWN. Results go in `runs/<YYMMDD-NN>/` in a results PR and nowhere else, with `evals.json` as a byte-for-byte snapshot of this definition and its digest as `definition.digest` in `run.json`. No evaluator is chosen here, and a run needs the Owner's go.
