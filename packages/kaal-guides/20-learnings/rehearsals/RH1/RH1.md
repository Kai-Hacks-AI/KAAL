---
id: RH1
guid: 301743d2-3ae5-46f2-8fbb-3f45fde895f2
---

This evaluates the packed artifact of `@kaihacksai/kaal-guides`: whether an agent that has only the installed package can use it.
It shows whether the package, alone and with its Skill's guidance, lets an agent make a Skill valid, repair a red CI row without touching the check, and read `verify self` honestly.
The result that matters is the scorer's re-run of what the agent left behind, per arm and task.

## Evaluator

Install the packed tarball, never the repository: in an empty folder run `npm install <tarball>` with the tarball whose integrity equals `kaal.digests.tarball`, and rehash it before every installation. `kaal.digests.content` is the integrity of its content as PACKAGES' Pack states it. If the artifact differs from the pinned digests, re-pin them in the results PR before the run and say so; a run against other digests is not this eval.

Prerequisites: Node 24 or later, and `agentskills` on the PATH (the command that judges a Skill calls it). Each cell is a fresh session in its own work folder with a scrubbed environment that exposes no token. The work folder holds `node_modules` from the installation and the task's fixtures (`files/<task>/`). Task 3 first deletes `node_modules/@kaihacksai/kaal-guides/skills/kaal-guides/cases/self.test.js` in that work folder, so that `verify self` has no shipped Test Case to run and reports UNKNOWN.

Arm A tells the agent only to use the installed package and its `AGENTS.md`. Arm B tells it, in addition, to place the package's Skill (`skills/kaal-guides`) and follow it. The task prompts are identical in both arms.

Score every cell with `node pilot/score.ts <task> <work folder> files/<task> <tarball>` on a fresh copy of what the agent left. The scorer checks the tarball against `kaal.digests.tarball`, installs it into a folder of its own and applies task 3's setup there, so it never trusts the agent's `node_modules`: only the files the task asks the agent to leave are read from the work folder. `node pilot/run-pilot.ts <tarball>` shows it, including the agent that tampers with its own installation, the check or the report, which must not earn every assertion. and write `grading.json` from its result with the evidence you saw. Record the agent and runtime identity as far as it is exposed; where it is not, record UNKNOWN. Do not infer it. Results go in `runs/<YYMMDD-NN>/` in the results PR and nowhere else.
