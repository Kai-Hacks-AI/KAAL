---
id: RH2
guid: 32c5b19c-5b53-495e-9353-38ac56d70e8f
---

This evaluates the packed artifact of `@kaihacksai/kaal-guides` as a four-step escalation, BASS: Bare, Agents, Skill, Script, on what GUIDES is for: that agents write better Agent Skills, scripts and guidance than they do alone.
It shows what each step adds when an agent has to author a Skill from a messy description, improve a weak Skill without changing its purpose, and turn a check that is left to the reader into a script that another agent can run.
Every task asks for one outcome, the same prompt in every arm, and every cell is run three times. The result that matters is the quality of what the agent left behind, scored on criteria declared before the run: the scorer's replay and a blind second grader's reading of the kept work.

## Evaluator

Install the packed tarball, never the repository: in an empty folder run `npm install <tarball>` with the tarball whose integrity equals `kaal.digests.tarball`, and rehash it before every installation. `kaal.digests.content` is the integrity of its content as PACKAGES' Pack states it. **The evaluator never re-pins.** GUIDES pins the digests, before the evaluation and with the Owner's authorization. If the artifact you rebuild or are given differs from the pinned digests, **stop and report to GUIDES**: GUIDES reconciles the definition separately, in its own PR, before any run, and a run against other digests is not this eval. The run records only the digests it observed. Before any run, `kaal-guides verify eval <this folder> --definition` must be PASS.

Prerequisites: Node 24 or later, and `agentskills` on the PATH (the command that judges a Skill calls it). Each cell is a fresh session in its own work folder with a scrubbed environment that exposes no token, and every cell is run `kaal.repeats` (3) times, each repeat in a fresh session. Isolation is not required and sub-agents are valid; when a lower arm is seen using what belongs to a higher arm (for example an agent at `skill` running a package command), record it in that cell's grading evidence as a finding, state only what was observed, and infer no intent. The prompt is the same in every arm; what differs is only what the agent is given:

- `bare`: the task's files (`files/<task>/`) only.
- `agents`: the task's files and the package's `AGENTS.md`, taken from the tarball, in the work folder.
- `skill`: the task's files and the tarball's `skills/kaal-guides/` folder placed without its `scripts/` directory; no package is installed.
- `script`: the task's files and an installation of the tarball in the work folder (`node_modules` with its command and libraries). Make it as the pilot does: the work folder holds a manifest `{"name":"rh2-work","private":true}`, then `npm install <tarball>`; the scorer rebuilds the same installation fresh and compares it byte for byte.

Quality is judged on the criteria that each task declares in `evals.json` (correctness, usability, fitness), each 0, 1 or 2 with the anchors written there. Score every cell in two ways, and record both in its `grading.json`:

1. The scorer: `node pilot/score.ts <task> <work folder> files/<task> <tarball> <arm>` on a fresh copy of what the agent left, with the arm (`bare`, `agents`, `skill` or `script`) whose baseline it starts from: the task's files plus only what that arm is given (nothing, `AGENTS.md`, the package's Skill folder, or the installation), so a file the agent added, changed or deleted outside the Skill folder, or in what the arm supplied, fails the assertion. The baseline is rebuilt from the pinned tarball, never an exemption by path. It prints one result per assertion and the scorer's score for each criterion; its scores are replayable proxies, and validity (`verify skill`) is a gate for a cell to be scored, never a score. It judges with its own trusted installation of the pinned tarball and reads from the work folder only what the task asks the agent to leave.
2. A blind second grader, who does not know the arm, reads the kept `work/` of each cell and scores the same criteria (usability and fitness above all, which no script can judge). Record who graded, and for which cell the two disagree.

`node pilot/run-pilot.ts <tarball>` shows the scorer on a reference solution and a deliberately poor one for every task, and on an agent that tampers with its own installation: the reference earns the top on every criterion, the poor one clearly less, and the tampering does not earn every assertion. Keep each cell's agent work under `work/` of that cell (`runs/<YYMMDD-NN>/<arm>/<task>/<k>/work/`), without any binary. Record the agent and runtime identity, model, sampling and tokens as far as they are exposed; where they are not, record UNKNOWN. Do not infer it. Results go in `runs/<YYMMDD-NN>/` in the results PR and nowhere else, with `evals.json` as a byte-for-byte snapshot of this definition and its digest as `definition.digest` in `run.json`.
