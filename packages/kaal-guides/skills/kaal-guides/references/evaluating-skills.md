# Evaluating a skill

Use the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Define a realistic prompt, expected output and any fixtures in the skill's source-side `evals/evals.json`. Use a clear behaviour in the case name.

GUIDES defines the eval and its evidence format. REVIEWS runs the same task with and without the Skill in fresh sessions. Keep the inputs, model settings and available tools the same. Give each run its own work area. Start agent sessions with a scrubbed environment that does not expose `GITHUB_TOKEN`. Verify observable assertions with evidence from the outputs and validate their usefulness against the task.

Keep the exact task definition and fixture references in `definition.json` at the rehearsal root. For a numbered rehearsal, use the consumer's configured `RH<n>` directory as that root and put each execution under `runs/YYMMDD-RR/`. For a date-named rehearsal at `20-learning/rehearsal/YYMMDD-RR-<behaviour>/`, the rehearsal root also holds the execution. `RR` starts at `01` each day.

Under the execution's case directory, retain `with_skill/run.json` and `without_skill/run.json`. Each record links to that arm's output and grading. For each run, capture the agent and fresh session identity, model and settings, runtime, available tools and a digest over the exact evaluated Skill content. Record the same candidate digest in both arms and indicate which arm received that content. State any settings or measurements the runtime did not expose.

Save the observed comparison, including an equal result, in `benchmark.json` at the execution root. Record timing or token counts when measured, and state what the number of runs supports. Missing evidence cannot establish readiness. Eval cases, fixtures and run evidence stay in the source repository.
