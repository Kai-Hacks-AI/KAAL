# Language-agnostic behavioural testing: assessment

Investigation for Kai (1 Dec). Preparation only: Rust and C# follow once `kaal-controls` and `kaal-testing` are on npmjs. This commits to no format and no framework. Testing supplies the facts; Architecture and Controls decide.

## Question

How do several independent implementations of one KAAL capability share one behavioural specification, while implementation and implementation-specific tests stay language-specific? Intent, requirements, architecture and expected behaviour stay language-neutral.

## What was run (spike)

Subject: `kaal-controls` F34 (modes judged), the Case T1108. The expected values were written from the F34 requirement text, not read from the TypeScript output. Same behaviour, three notations, two implementations:

| Form | Lines | Runs against |
|---|---|---|
| JSON vectors (7 rows) | 9 | black-box harness |
| Gherkin (1 Scenario Outline, 7 examples) | 15 | cucumber-js and Rust `cucumber` |
| Markdown table | 10 | not executed (a reader and a generator source) |
| Black-box harness (any language, any CLI) | 17 | TS CLI (`judge-mode.mjs`) and a Rust binary |
| Gherkin to vectors generator | 4 | proves the table is the same data |
| Node step definitions | 8 | the TS library |
| Rust step definitions | 24 | a Rust implementation |
| Rust implementation of the three simple modes | 21 | the 7 vectors |

Results: all 7 vectors GREEN on the TS CLI and on the independent Rust binary through one harness. All 7 scenarios (28 steps) GREEN under cucumber-js and under Rust `cucumber`, from the same `.feature` file, unchanged. The `.feature` converts to the vectors with a 4-line script. .NET (Reqnroll) was not run: `dotnet` is absent. Not measured: the ratchet modes (T1109 to T1114).

## Findings

1. **One neutral table carries the behaviour; the notation is the smaller question.** The mode × findings → verdict/blocked behaviour is a table. JSON, Gherkin examples and Markdown hold the same facts and convert to each other mechanically.
2. **A black-box harness gives the strongest independence.** The harness knows nothing of the language. Rust passed without a binding, only a CLI with the same flags and exit codes. Cost: the capability needs a stable CLI or stdin/stdout contract. `kaal-controls` already has one (`judge-mode.mjs`, JSON in and out, exit 0, 1, 2). The Controls contract surface (library, CLI, Skill scripts) is Architecture's call.
3. **Per-language bindings cost little for the same notation.** Gherkin step definitions were 8 lines in JS and 24 in Rust (a duplicate of the logic, because the Rust crate has no library to call). They are the part that stays language-specific, which is what the brief wants.
4. **Agent-readability favours text with structure, not prose.** Kai's theory is that the format helps an agent. What the spike supports: a Gherkin Scenario Outline gives an agent the intent in plain words ("a control in preventive mode, it reports a, the verdict is FAIL") and the data in a table, in 15 lines, with no code. JSON vectors give the data only; the title is the only prose. Markdown tables read the best of all and carry no step grammar to learn. For an agent writing a new implementation, the sentence is not what helps. The compact table of examples is. Prose steps help when the behaviour is a sequence (given, when, then) with state, and they get long there. Not measured: an agent reading each form. That is a pilot, not an opinion.
5. **Gherkin's step layer is the cost.** Each distinct sentence needs a step definition in each language. Wording drift between feature files breaks bindings. Free text is also unvalidated: `none` and `unknown` are conventions of the steps, not of the format. A JSON Schema validates vectors; nothing validates a sentence.
6. **Stateful Cases fit data less naturally.** T1112 (baseline growth, stale allowance, rollback) is a sequence. The library functions behind it are pure (`judgeRun`, `applyBaseline`, `judgeProgress`), so a vector can carry `{findings, baseline, previous}` and the expected result. Sequences would be a list of steps in a vector; that is where Gherkin reads best. Prove it on T1112 before choosing.

## Recommended architecture (for decision, not decided)

Separate three things:

1. **Shared behavioural specification: Cases as data.** One file per behaviour in a neutral text form. Each Case has a stable plain id, the Requirement it checks, an input and an expected result. The expected result derives from the Requirement. The form is open: JSON vectors, or a Gherkin Scenario Outline with the examples table as data. The generator proved either converts to the other for a table-shaped Case.
2. **Language-neutral execution: a black-box harness over a CLI.** Run each implementation by its command line and judge stdout, stderr and exit code against the Case. This is the primary route, because it keeps the specification free of bindings.
3. **Language-specific tests: bindings and implementation tests.** Native tests (`.test.mjs`, `cargo test`, xUnit) and optional thin Gherkin bindings stay with the implementation. They test internals the CLI cannot see. They may run the shared Cases through a library call as a faster path.

Evidence: one result record per Case and implementation, `{id, state, impl, platform}`, the shape `kaal-testing` already records with `execution.platform` and the red-list input Engineering's C65 reads. `impl` is the only new field. Case ids stay plain, so a red list names a Case the same for every implementation. A Case marked RED for `impl: rust` and GREEN for `impl: ts` is the migration meter.

Traceability: the Case id, the Requirement it points at and the Defects it covers stay in the neutral file. Cases point at Defects, as today. Nothing in an implementation points upward.

## Progressive conversion without loss of coverage

Classification from the earlier trial for the 112 `kaal-controls` Cases: 24 call the library, 43 run the CLI (shareable), 41 only check docs or JSON (already neutral), 4 other. A conversion path that loses nothing:

1. Pick one Case. Write its vectors from the Requirement. Run them against the TS CLI.
2. Run the native Case and the vectors side by side. Both GREEN is the entry.
3. A mutation check on the TS implementation: each mutation the native Case catches, the vectors must catch too. Only then retire the native Case, and record the vector file in its place with the same id.
4. A guard in Controls: no Case id disappears from the registry without the same id in the neutral set.

`planned-red.json` names Cases by runner path rather than plain id (Engineering's C65). Plain-id red lists are a prerequisite for sharing ids across languages.

## Open risks

- Rust and C# toolchains were run for Rust only; Reqnroll (C#) is untested here.
- The spike is one table-shaped behaviour. Stateful, file-system and Git-bound Cases (Hosting) are not covered; those stay language-specific by Kai's OS rule.
- A neutral specification still needs an owner for the CLI contract of each capability.
- Agent-readability claims are reasoned, not measured.

## Suggested next steps (each its own PLAN, none started)

1. Pilot of about 10 `kaal-controls` Cases in the winning notation, including T1112 as the stateful probe, with the mutation check above. Decides Gherkin versus data.
2. Plain ids in `planned-red.json` (with Engineering).
3. An agent-reading trial: give an agent each notation and ask it to implement the three modes in Rust; compare results.

The spike (specs, harness, Rust crates, step definitions) is kept outside the repository in the project files.
