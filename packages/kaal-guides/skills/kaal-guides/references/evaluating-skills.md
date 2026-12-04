# Evaluating a skill

Use the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Define a realistic prompt, expected output and any fixtures in the skill's source-side `evals/evals.json`. Use a clear behaviour in the case name.

Run the same task with and without the skill in fresh sessions. Keep the inputs, model settings and available tools the same. Give each run its own work area. Verify observable assertions with evidence from the outputs and validate their usefulness against the task.

Use the consumer's configured rehearsal identifier, including `RH<n>` where configured. Otherwise use `20-learning/rehearsal/YYMMDD-RR-<behaviour>/`, where `RR` starts at `01` each day in that rehearsal folder. Keep the exact task definition and fixture references in `definition.json`. Under the case folder, retain each arm's record in `with_skill/run.json` or `without_skill/run.json`, with links to its output and grading. For each run, capture the agent and fresh session identity, model and settings, runtime, available tools and a digest over the exact evaluated Skill content. Record the same candidate digest in both arms and indicate which arm received that content. State any settings or measurements the runtime did not expose.

Save the observed comparison, including an equal result, in `benchmark.json` at the rehearsal root. Record timing or token counts when measured, and state what the number of runs supports. Missing evidence cannot establish readiness. Eval cases, fixtures and run evidence stay in the source repository.
