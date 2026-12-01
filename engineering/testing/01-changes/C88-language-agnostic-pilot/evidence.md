# C88 evidence

## Provenance

`origin/main` at `04dbc08b` (1 Dec), Node 22.23.4, `cargo` 1.97 and .NET SDK 8.0.134 (installed from `apt`) in the sandbox. The spikes: `engineering/testing/02-learnings/language-agnostic-behavioural-testing.md` on `kaal/testing/lang-agnostic-assessment`, and the spike material in the project files (`testing/language-agnostic-spike2.tgz`).

## 1. What exists

- The spike harness (36 lines), three loaders (16, 41 and 2 lines) and a 16-line closed-vocabulary check; the real JavaScript `judge-mode.mjs`, a 68-line Rust and a 55-line C# implementation of the F34 command line; 19 Cases in three forms that load to identical Case lists; 27 seeded defects, all caught.
- The spike's Gherkin and vector forms were generated once from the Markdown by a short script that was not kept; the pilot keeps a deterministic generator. No stateful chaining in the harness, no command line for F39 (`judgeRatchetStep` takes one JSON object and returns one JSON answer, so an adapter of a few lines is enough; this was called once, not yet built), no plain ids that map to native Cases, and no measured agent trial.
- The native `controls/T1112` is GREEN on `main`. It chains four runs, the last two using `improved.next` as the reference.

## 2. RED on this PLAN tree (observed)

Throwaway prototypes of the five Cases, which check that the placed files, specifications and records exist (the shape checks are written in the DO), run against this tree:

| Case | Tests | Result |
| --- | --- | --- |
| `testing/T440` | `testing/I56`, `F187` | RED: `I56.md is absent` |
| `testing/T441` | `testing/F187` items 1, 2 | RED: `spec/pilot.spec.md is absent` |
| `testing/T442` | `testing/F187` items 3, 4 | RED: `records/js.spec.md.first.json is absent` |
| `testing/T443` | `testing/F187` item 5 | RED: `records/mutation.json is absent` |
| `testing/T444` | `testing/F187` items 6, 7 | RED: `records/comparison.json is absent` |

5 RED, 0 GREEN, 0 import or syntax errors. After the amendment the Cases do not require GREEN implementations; the prototypes check presence only, so the observation is unchanged. These are RED because nothing is placed, which is the planned state; they do not yet show that the shape checks can fail for the right reason, and the DO writes those and shows each one failing on a seeded fault (a missing field, a wrong hash, a defect caught only natively, a missing measured value) before relying on it.

## 3. GREEN is reachable

For the parts the spikes covered, yes: the same specification ran GREEN on three implementations, and 27 of 27 defects were caught. For the new parts it is a design claim and not yet shown: the chained step (`$1.next`) is one more field in the loader and one more substitution in the harness; the F39 adapter takes one input file and prints one answer; independent authorship and the agent trial may give a worse result than the spikes, and the pilot reports it either way.

## 4. What this evidence does not show

- That the Cases T441 to T444 fail for the right reason: the DO shows it.
- That a fresh agent can write the Rust or C# from one form alone: that is what the pilot measures.
- That any of this holds for a capability without a command-line boundary, or one that touches files, Git or the operating system.
