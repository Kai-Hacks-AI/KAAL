# Evaluating a skill

Use the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills). Define a realistic prompt, expected output, fixtures and assertions for each task, and use a clear behaviour in the task's name. GUIDES defines the eval and its evidence format; whoever the owner chooses runs it. The definition names no model, no runtime and no evaluator, and holds no binary.

## The eval folder

An eval is one folder with two files, `evals.json` and a short marker `<id>.md`, plus `pilot/` and `runs/`. The package's REQ10 states the standard and `kaal-guides verify eval <location>` judges it.

- `evals.json` is the agentskills.io core (`evals` with `prompt`, `expected_output`, `files`, `assertions`) and carries the run setup under `kaal`: `digests` (pinned, rehashed before every installation), `arms` (with `couldShow` when there are several, since N=1 with equal arms shows no guidance effect), `expectedUnknown`, and per task `asks` (for each assertion, the text of the prompt that asks for it) and `pilot`.
- The marker has `id` and `guid` frontmatter, a few plain lines for people (what is evaluated, why, which result matters) and one `Evaluator` chapter (the digest gate, when to record UNKNOWN). Runs point back at its guid.

## Writing a task

Every assertion must be reachable from the prompt: if the scorer checks a property, the prompt asks for it. The scorer re-runs what the agent leaves behind in a fresh copy, so a task leaves one self-contained, re-runnable artifact; never ask to "edit and run again". A script that needs fixtures creates them itself, and the prompt says whether it may use the platform for that. The prompt and the scorer's permissions never contradict each other. Pilot every task before its PLAN merges: write a reference solution only from the prompt, score it in a fresh copy the way the evaluator will, and record the counts.

## Running and recording

Run the same task in fresh sessions per arm with the same inputs, model settings and tools, each in its own work area, with a scrubbed environment that does not expose `GITHUB_TOKEN`. Record per run the agent and fresh session identity, model and settings, runtime and tools as far as the runtime exposes them, and say what it did not expose; accept that, never infer it. Pin the digest of the exact content evaluated in `evals.json` and record the digest values observed in the run.

Results sit in `runs/<YYMMDD-NN>/`: `run.json` (definition guid, observed digests, `complete`), `benchmark.json` (counts per arm, equal results included) and, for each arm and task, `<arm>/<task id>/grading.json` (the task's assertions with `passed` and evidence, and a summary that reconciles) and `timing.json`. Use these agentskills.io file names and no others. Missing or empty evidence, an incomplete run and no run are UNKNOWN; a contradiction (a digest that differs from the pinned one, another definition guid, counts that do not reconcile) is FAIL. `verify eval` PASS means the structure and the consistency of the evidence conform, not that the evaluator's scoring or conclusions are right; adverse outcomes still pass.

GUIDES raises the eval definition PR (collector branch `kaal/eval/<name>`, for example `kaal/eval/guides`); the evaluator raises only a results PR that touches `runs/<id>/`. Records under `20-learning/rehearsal/` made before this standard (with `definition.json` and `with_skill`/`without_skill`) are history and stay as they are. Eval definitions and run evidence stay in the source repository, never in the deployed Skill.
