---
id: RH2
guid: 403f4ca6-58db-4183-9c5e-46369b255282
---

This evaluates `@kaihacksai/kaal-changes` as a four-step escalation, BASS: Bare, Agents, Skill, Script.
It asks whether the package makes an agent better at managing change, not only at filling in a structure: recording a move as independently closable Gaps, repairing Cases that point at the wrong thing so that delivery can be known, and saying which Changes are delivered without guessing from missing evidence.
Every task asks for one outcome, the same prompt in every arm; the result that matters is the scorer's judgement of what the agent left behind, per arm and task. RH1 (a stub from before the standard) stays as history.

## Evaluator

`kaal.digests.content` pins the shipped Skill of `kaal-changes` (`13-source/skills/kaal-changes`, or the same folder of the installed package). The scorer checks the Skill folder you give it against that digest before it judges anything. On a mismatch it stops: never re-pin the definition or the artifact; stop, and report to CHANGES, which reconciles the pin separately. The digest of the packed tarball is UNKNOWN until PACKAGES delivers one and CHANGES pins it. Before any run, `kaal-guides verify eval <this folder> --definition` must be PASS, which the consumer composes.

Each cell is a fresh session in its own work folder with a scrubbed environment that exposes no token. Isolation is not required and sub-agents are valid; when a lower arm is seen using what belongs to a higher arm, record it in that cell's grading evidence as a finding, state only what was observed, and infer no intent. The prompt is the same in every arm; what differs is only what the agent is given:

- `bare`: the task's files (`files/<task>/`) only.
- `agents`: the task's files and the package's `AGENTS.md` in the work folder.
- `skill`: the task's files and `skills/kaal-changes/` placed without its `scripts/`; no package installed.
- `script`: the task's files and the installed package.

Score every cell with `node pilot/score.ts <task> <work folder> <skill folder>` on a fresh copy of what the agent left; it needs nothing from the arm and never runs the agent's own tools. `node pilot/run-pilot.ts <skill folder>` shows the reference solutions scoring every assertion and the wrong answers (nothing left, Cases deleted, every Change declared delivered, absence read as delivered) not doing so. Write `grading.json` from the scorer's result with the evidence you saw, and record which command the agent ran, if any, as evidence. Record the agent and runtime identity as far as it is exposed; where it is not, record UNKNOWN. Keep each agent's work folder with the run. Results go in `runs/<YYMMDD-NN>/` in the results PR and nowhere else, with `evals.json` as a byte-for-byte snapshot of this definition and its digest as `definition.digest` in `run.json`.
