# Evaluating a skill

Use the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Define a realistic prompt, expected output and any fixtures in the skill's source-side `evals/evals.json`. Use a clear behaviour in the case name.

Run the same task with and without the skill in fresh sessions. Keep the inputs, model settings and available tools the same. Give each run its own work area. Verify observable assertions with evidence from the outputs and validate their usefulness against the task.

Keep the run under `20-learning/rehearsal/YYMMDD-RR-<behaviour>/`, where `RR` starts at `01` each day in that rehearsal folder. Keep each case's `with_skill/` and `without_skill/` output and grading separate, and save the comparison in `benchmark.json` at the run root. Record timing or token counts when measured, and state what the number of runs supports. Eval cases, fixtures and run evidence stay in the source repository.
