# Language-agnostic behavioural testing: assessment

Investigation for Kai (1 Dec), two spikes. It commits to no format and no framework, and migrates no existing Case. Testing supplies the facts; Architecture and Controls decide. Rust and C# production work follows once `kaal-controls` and `kaal-testing` are on npmjs.

## The objective

Maximise the independence of the specification, the test setup, the execution and the judgement from the implementation language. BDD or Gherkin is one possible notation, not the aim.

## Spike 2 (the one that answers the brief)

Subject: `kaal-controls` F34 (modes judged, items 2 to 6): three station modes and the ratchet comparison. 19 Cases: 7 on modes, 12 on the ratchet. Expected values were written from the F34 requirement text, not read from an implementation.

Three implementations of one command-line contract (`--mode --findings --baseline --previous`, JSON files in, JSON out):

| impl | what | size |
| --- | --- | --- |
| `js` | the real `judge-mode.mjs` and `ratchet.mjs`, copied unchanged | 158 lines |
| `rust` | written for the spike | 68 lines |
| `cs` | .NET 8, written for the spike (the SDK installs from `apt` in the sandbox) | 55 lines |

One shared external harness (`run.mjs`, 36 lines) reads a specification, runs the implementation as a command line, compares the answer with the expectation and writes a record `{impl, spec, specSha256, platform, counts, cases:[{id, requirement, state}]}`. It holds no judging logic: it spawns a process and compares fields. The same specification was written in three forms, each with its own loader.

### Results

1. **One authoritative, readable specification with stable ids.** `modes.spec.md`: one `###` heading per Case (`M01` to `M07`, `R01` to `R12`), a `Requirement: F34.n` line, bullet inputs, an `Expect:` list. An omitted input is not passed. The three forms load to identical Case lists (deep equal), so they carry the same facts.
2. **The same outer Cases ran on JavaScript, Rust and C#.** 19 of 19 GREEN on each, from each of the three forms (9 runs). The specification hash is the same in the three records.
3. **Shared external harness.** It works because every capability here has a command-line boundary. Where a capability has no such boundary (for example it is only a library call), the Case cannot run this way; that is a fact about the capability, and the per-language binding is then the fall-back.
4. **Bindings do not implement the behaviour.** There are no per-language bindings in this spike: the harness is the only code outside the implementations, and it compares what the command prints. In spike 1, native step definitions for Rust `cucumber` had to carry a second copy of the logic under test (24 lines), because the crate had no library to call. A shared harness avoids that; a native Gherkin binding invites it.
5. **Deliberate defects in each implementation are caught by the unchanged Cases.** Nine source-level defects per language (a detective check that blocks, an UNKNOWN that does not block in a blocking mode, a grown baseline not noticed, a stale allowance not noticed, a failing run that carries `next`, a missing reference taken as empty, a repeated name accepted, a spent ratchet not called spent, a new finding not noticed), each applied to a throwaway copy, built, and run against the unchanged harness and specifications. 27 of 27 caught. The same Cases fail in all three languages for the same defect, and the same Cases fail whichever of the three forms is used (for example the stale allowance is `R04` everywhere, the ignored new finding is `R02`, `R06` and `R08`).
6. **Comparison of the three forms** (below).
7. **Fit with KAAL's evidence and loops** (below).

### Comparison of the three forms

| | Markdown | Gherkin | Structured vectors (JSON) |
| --- | --- | --- | --- |
| size, 19 Cases | 198 lines, about 1,020 tokens | 178 lines, about 1,300 tokens | 21 lines (one per Case), about 1,250 tokens |
| loader | 16 lines | 41 lines, 23 step phrases | 2 lines |
| reading, by a person or an agent | headings, labelled bullets, the requirement beside the Case; nothing to learn | sentences read as a story; fixed phrases repeat (`the baseline is missing`) | dense; one long nested line per Case; a Case is hard to scan or diff |
| a mistyped input name | silently ignored until the shared validation of the harness (16 lines) refuses it | refused for free: no step matches | silently ignored until the same validation |
| adding a Case | about 10 lines in one place | about 10 lines, plus new step phrases when the wording is new | one long line |
| native tool support | none needed | cucumber-js, Rust `cucumber`, Reqnroll; each needs its own step layer | none needed |

What the measurements support:

- **Agent-readability.** For table-like and field-like Cases, the Markdown form is the most compact and the clearest to read, and carries no grammar. Gherkin reads as plain speech, which is what Kai's theory predicts helps an agent, but the same words and the same boilerplate repeat, and the grammar is a second thing to learn and keep consistent. JSON is the least readable and the easiest to process.
- **Determinism.** All three forms execute identically once loaded. The difference is in the loader: Gherkin's step grammar makes a phrase mean exactly one field and refuses an unknown phrase; Markdown and JSON need a closed vocabulary check, which is 16 lines and was shared.
- **Maintainability.** The cost of Gherkin is the step layer, paid once in the shared harness (41 lines) and again in every native runner. Markdown and JSON have no step layer.
- **Not measured.** I did not run an agent against each form. The readability points above are from size, structure and the failure behaviour of loaders, not from an agent's results.

### Fit with Case traceability, RED/GREEN evidence and the loops

- **Traceability.** Case id (the heading) to Requirement item (the `Requirement:` line) lives in the neutral specification, as KAAL's Cases do today. A Defect Case would be one more heading that names the defect. Nothing in an implementation points up. The spike ids (`M01`, `R03`) are a stand-in: the neutral Cases would carry KAAL's own Case ids.
- **RED/GREEN evidence.** The record above is the unit: Case id, Requirement, `impl`, state, specification hash, platform. It maps onto the red-path input of Engineering's C65 (`{id, state}` per observed Case). A planned red is a plain Case id for one `impl`.
- **Multi-loop TDD.** The outer loop is the shared Case; the inner loop is each language's own tests (`node:test`, `cargo test`, xUnit), which this does not replace. Observed in the spike: before the Rust ratchet was written, the shared Cases gave 12 RED (all ratchet) and 7 GREEN; for C# 11 RED and 8 GREEN. The C# stub reached `R09` GREEN by accident (a stub that says "could not judge" satisfies it), so a GREEN on its own is not proof that the behaviour exists; the seeded-defect run is the check that it does. After the implementations were written, 0 RED.

## Recommendation (for Architecture and Kai to decide)

Separate three things:

1. **A shared behavioural specification**: one authoritative neutral text per capability, with a stable id for each Case, a Requirement reference, inputs and an expected answer. Markdown fits best on the evidence; Gherkin and vectors can be generated from it where a tool wants them (a short generator, run once, produced both here).
2. **A shared external harness** over the capability's command line, with a closed vocabulary, and an impl-neutral result record.
3. **Language-specific work stays language-specific**: the implementation, its native unit tests, and any Case that needs internals the command line cannot show.

No framework is required. A native BDD runner is optional and is then only a thin caller of the shared harness, never a second copy of the behaviour.

## Limits of this evidence

- One capability, with a JSON command-line boundary. File-system, Git and operating-system Cases (Hosting) are not covered; by the Owner's rule they stay with Hosting.
- The Rust and C# implementations were written by the same author who wrote the specification, after reading the JavaScript. Independent authorship is not shown. The defects are nine hand-picked source edits per language, not an exhaustive mutation run.
- The command-line contract (flags, JSON shape) was fixed by the existing `judge-mode.mjs`. Whether that contract is the capability boundary is the Architecture's call. The exit code was not made part of any Case.
- Reqnroll (native C# Gherkin) and Gauge or Concordion were not run.
- The agent-readability reading is reasoned, not measured.

## Suggested next steps (each its own PLAN, none started)

1. An agent trial: give an agent only one form and the command-line contract and ask it for a Rust implementation; compare the three forms by the number of RED Cases on the first run.
2. A second capability with a different boundary (a Testing Case with files in and a report out) to see where the command-line boundary breaks.
3. Plain Case ids in `planned-red.json` (with Engineering) so a red list can name a Case for one `impl`.

The spike (specifications, harness, the three implementations, the mutation runner, the evidence records) is kept in the project files, outside the repository.
