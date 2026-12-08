---
id: REQ10
guid: 455f592b-1263-4332-a07f-b91b5ec8a087
---

# REQ10 - An eval is defined in two files, piloted, and its runs are checked against it

An eval of a Skill or package is one folder with two files: `evals.json` and a short marker `<id>.md`. `evals.json` stays the agentskills.io core (`evals` with prompt, expected output, files and assertions) and also carries the run setup under `kaal`: the pinned digests, the arms and what each pair of arms could show, the rows expected to be UNKNOWN, and for every task what the prompt asks for each assertion and the result of its pilot. The marker has `id` and `guid` frontmatter, opens with a few plain lines for people (what is evaluated, why, which result matters) and holds one chapter, `Evaluator`, for whoever runs it (the digest gate, when to record UNKNOWN). The definition is model-agnostic and holds no binary.

A task is piloted before its definition is merged: a reference solution written only from the prompt is scored the way the evaluator will score, in a fresh copy, and passes every assertion with the counts recorded. Every assertion quotes the part of the prompt that asks for it. Results sit in `runs/<YYMMDD-NN>/`, name their files as agentskills.io does (`benchmark.json`, `grading.json`, `timing.json`) beside `run.json`, and point back at the marker's guid. A run is judged for the evidence it holds, not for the word `complete`:

- every expected cell, each arm of `kaal.arms` for each task of `evals.json`, has a `grading.json` and a `timing.json`, and the run has a `benchmark.json`; each is non-empty valid JSON;
- a grading lists exactly the task's assertions (by text) with a `passed` each, and its summary counts reconcile with them; the benchmark's counts per arm reconcile with the cells' gradings;
- the run records the digest values it observed, and they equal the digests pinned in `evals.json`; a self-declared `MATCH` is not identity.

Missing or empty evidence, an incomplete run, or no run is UNKNOWN. A contradiction (a digest that differs from the pinned one, a different definition guid, counts that do not reconcile, a grading for other assertions, a foreign result file name) is FAIL. A definition that is not met is never silently PASS.

`kaal-guides verify eval <location>` judges one eval folder and reports the marker's id and guid. PASS means structural conformity to this standard, including completeness and consistency of the evidence (files, digests, definition guid, counts); it is not an endorsement of the evaluator's scoring, interpretation, conclusions or product verdict, which remain open to challenge. A structurally conforming run whose gradings are adverse (failed assertions, FAIL cells, findings) still passes verification. [TC38](../02-changes/CHG9/gaps/GAP1-two-files-and-a-marker.case.test.ts) to [TC41](../02-changes/CHG9/gaps/GAP4-runs-are-checked.case.test.ts) verify its gaps; the permanent Case is written when the DO moves them here.
