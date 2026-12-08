# Evaluating a skill

Use the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Define a realistic prompt, expected output and any fixtures in the skill's source-side `evals/evals.json`. Use a clear behaviour in the case name.

GUIDES defines the eval and its evidence format. REVIEWS runs the same task with and without the Skill in fresh sessions. Keep the inputs, model settings and available tools the same. Give each run its own work area. Start agent sessions with a scrubbed environment that does not expose `GITHUB_TOKEN`. Verify observable assertions with evidence from the outputs and validate their usefulness against the task.

Keep the exact task definition and fixture references in `definition.json` at the rehearsal root. For a numbered rehearsal, use the consumer's configured `RH<n>` directory as that root and put each execution under `runs/YYMMDD-RR/`. For a date-named rehearsal at `20-learning/rehearsal/YYMMDD-RR-<behaviour>/`, the rehearsal root also holds the execution. `RR` starts at `01` each day.

Under the execution's case directory, retain `with_skill/run.json` and `without_skill/run.json`. Each record links to that arm's output and grading. For each run, capture the agent and fresh session identity, model and settings, runtime, available tools and a digest over the exact evaluated Skill content. Record the same candidate digest in both arms and indicate which arm received that content. State any settings or measurements the runtime did not expose.

Save the observed comparison, including an equal result, in `benchmark.json` at the execution root. Record timing or token counts when measured, and state what the number of runs supports. Missing evidence cannot establish readiness. Eval cases, fixtures and run evidence stay in the source repository.

## The eval folder

An eval is one folder with two files, `evals.json` and a short marker `<id>.md`, plus `pilot/` and `runs/`. The package's REQ10 states the standard and `kaal-guides verify eval <location>` judges it.

- `evals.json` is the agentskills.io core (`evals` with `prompt`, `expected_output`, `files`, `assertions`) and carries the run setup under `kaal`: `digests` (pinned, rehashed before every installation), `arms` (with `couldShow` when there are several, since N=1 with equal arms shows no guidance effect), `expectedUnknown`, and per task `asks` (for each assertion, the text of the prompt that asks for it) and `pilot`. It names no model and no evaluator, and holds no binary.
- The marker has `id` and `guid` frontmatter, a few plain lines for people (what is evaluated, why, which result matters) and one `Evaluator` chapter (the digest gate, when to record UNKNOWN). Runs point back at its guid.
- Pilot every task before its PLAN merges: write a reference solution only from the prompt and score it in a fresh copy the way the evaluator will, with the counts recorded. Every assertion must be reachable from the prompt. The task leaves one self-contained, re-runnable artifact (never "edit and run again"); a script that needs fixtures creates them itself, and the prompt says whether it may use the platform for that. The prompt and the scorer's permissions never contradict each other.
- Results sit in `runs/<YYMMDD-NN>/` with `run.json` and agentskills.io names (`benchmark.json`, `grading.json`, `timing.json`). A missing or incomplete run is UNKNOWN; a mismatching one is FAIL. PASS means the structure and the consistency of the evidence conform, not that the evaluator's scoring or conclusions are right.
- GUIDES raises the eval definition PR (branch `eval/<package>`); the evaluator, whoever the owner chooses, raises only a results PR touching `runs/<id>/`.
