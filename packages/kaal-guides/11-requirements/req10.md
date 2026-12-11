---
id: REQ10
guid: 455f592b-1263-4332-a07f-b91b5ec8a087
---

# REQ10 - An eval is defined in two files, piloted, and its runs are checked against it

An eval of a Skill or package is one folder with two files: `evals.json` and a short marker `<id>.md`. `evals.json` stays the agentskills.io core (`evals` with prompt, expected output, files and assertions) and also carries the run setup under `kaal`: the pinned digests, the four arms (below), the rows expected to be UNKNOWN, and for every task what the prompt asks for each assertion and the result of its pilot. The marker has `id` and `guid` frontmatter, opens with a few plain lines for people (what is evaluated, why, which result matters) and holds one chapter, `Evaluator`, for whoever runs it (the digest gate, when to record UNKNOWN). The definition is model-agnostic and holds no binary.

Every eval climbs the same four arms, **BASS** (Bare, Agents, Skill, Script), `kaal.arms`, exactly these ids in this order, each saying what the agent receives (`gives`) and what the step from the previous arm could show (`couldShow`):

1. `bare`: the prompt only; nothing of the package.
2. `agents`: the package's `AGENTS.md` in the right place, and nothing else of it.
3. `skill`: one of the package's Skills without its binaries.
4. `script`: the Skill with its binaries and libraries, i.e. the installed package.

Any other set, order or a missing `gives` is a contradiction, FAIL `ARMS_BASS`. A run needs a cell for each of the four arms for each task; a missing cell is UNKNOWN. An eval is two elements with two gates. The **eval definition** (`evals.json` and the marker) is needed before the eval: it must pass `kaal-guides verify eval <location> --definition` before any run is made. The **eval run** (`runs/<id>/`) is needed before publishing: it must pass `kaal-guides verify eval <location>` with the run bound to the digest of the packed artifact that is to be published. The first gate is this requirement's; what a release needs from the second is the release's gate, which compares the run's digest with the packed artifact.

The definition alone is checked deterministically, with no run: `kaal-guides verify eval <location> --definition` judges the marker, the two files, the digests, BASS (the four arms in order, each with `gives` and `couldShow`), every task's quotes and pilot, and that no task names a command of the package: `kaal.binaries` lists the commands the package ships (for example `kaal-guides`), and a prompt or assertion that contains one is FAIL `TASK_ROUTE`. It reads no `runs/` folder, so a definition without a run is PASS or FAIL, never UNKNOWN for the missing run, and it can stand as a check in its own right. Without `--definition` the command also judges the latest run, as above.

A task measures the **same desired outcome in all four arms**. Its prompt and assertions state the outcome, never the route: they do not require that a command of the package was run, because at `bare`, `agents` and `skill` there is none, and requiring one would fix the result in advance instead of measuring what each step adds. How the agent got there is recorded in the grading evidence, and the scorer re-checks the outcome with its own trusted installation.

A run is attributable to the definition it was made under. Each run folder holds `evals.json`, a byte-for-byte snapshot of the definition it ran against, and `run.json` records that snapshot's digest (`definition.digest`, SRI `sha512`). When a folder holds several runs, the latest by `<YYMMDD-NN>` is the one judged, and it must have been made under the current `evals.json`: a latest run with no snapshot or digest, or whose digest is not the current definition's, is UNKNOWN (`RUN_DEFINITION_CHANGED`: the current definition has not been run). An earlier run is history and is not judged against the current definition, but one that records a digest must hold a snapshot that matches it; a snapshot that contradicts the recorded digest is FAIL. A run made before this standard, with no `definition.digest`, is attributed outside the run (to the commit and digest of the definition it ran under, in the ACT) and is not judged unless it is the latest.

Task ids and arm ids are non-empty and unique within the definition (a repeated id would be read as one cell and counted twice). A digest is an algorithm and an encoded value of that algorithm's exact length, `sha256`, `sha384` or `sha512`, in SRI base64 (`sha512-...`) or hex (`sha256:...`); the format is validated before a pinned and an observed value are compared, and a value that is not a digest, such as `MATCH`, is a contradiction even when both fields agree.

A task is piloted before its definition is merged: a reference solution written only from the prompt is scored the way the evaluator will score, in a fresh copy, and passes every assertion with the counts recorded. Every assertion quotes the part of the prompt that asks for it. Results sit in `runs/<YYMMDD-NN>/`, name their files as agentskills.io does (`benchmark.json`, `grading.json`, `timing.json`) beside `run.json`, and point back at the marker's guid. A run is judged for the evidence it holds, not for the word `complete`:

- every expected cell, each arm of `kaal.arms` for each task of `evals.json`, has a `grading.json` and a `timing.json`, and the run has a `benchmark.json`; each is non-empty valid JSON;
- a grading lists exactly the task's assertions (by text) with a `passed` each, and its summary counts reconcile with them; the benchmark's counts per arm reconcile with the cells' gradings;
- the run records the digest values it observed, and they equal the digests pinned in `evals.json`; a self-declared `MATCH` is not identity.

Missing or empty evidence, an incomplete run, or no run is UNKNOWN. A contradiction (a digest that differs from the pinned one, a different definition guid, counts that do not reconcile, a grading for other assertions, a foreign result file name) is FAIL. A definition that is not met is never silently PASS.

`kaal-guides verify eval <location>` judges one eval folder and reports the marker's id and guid. PASS means structural conformity to this standard, including completeness and consistency of the evidence (files, digests, definition guid, counts); it is not an endorsement of the evaluator's scoring, interpretation, conclusions or product verdict, which remain open to challenge. A structurally conforming run whose gradings are adverse (failed assertions, FAIL cells, findings) still passes verification. [TC43](test-cases/TC43-eval-standard.test.ts) verifies it by driving the command against eval folders it builds.

The standard is for every package, not only for GUIDES' own eval. The eval guide the Skill ships (`references/evaluating-skills.md`) teaches what this requirement asks of any eval: the four arms and what each gives, tasks that state one outcome for all four, the run snapshot and its digest, and the latest-run rule, so that the thread of another package can write, run and verify its own eval from the Skill and `kaal-guides verify eval <folder>` alone. A package's publication is evaluated against this standard; which result a release needs is the release's gate, not this requirement.
