# C88 change

## Finding

Two spikes (assessment on `kaal/testing/lang-agnostic-assessment`): 19 F34 Cases as Markdown, Gherkin and vectors; one 36-line harness; the real JS, a Rust and a C# implementation all GREEN; 27 seeded defects caught by the unchanged Cases. What they did not cover, and the pilot must:

- a stateful Case (T1112 chains `previous: improved.next`), and a richer input (F39: base and head baseline and history text, a Change, a window) with no command line today;
- stable plain ids that map to the native Cases, and a guard that nothing is lost against them;
- mutation evidence broader than nine hand-picked edits per language, and the same defects on the native Case set for comparison;
- a measured agent-readability comparison (the spikes reasoned it) and measured execution overhead;
- independent authorship of the Rust and C# implementations from the specification alone.

## PLAN

1. The intent (`I56`): a capability's behaviour is specified once, language-neutrally, and independent implementations are judged by the same Cases; the harness and the bindings never carry the behaviour under test.
2. The requirement (`F187`), the acceptance of the pilot:
   1. The neutral specification has 10 to 12 Cases with unique plain ids (`controls/P01` and on), each naming the Requirement item it checks and the native Case it mirrors (`controls/T1108`). It covers modes, the ratchet comparison, the stateful T1112 sequence and the F39 history.
   2. One authoritative neutral specification, in Markdown, is the only form that is written by hand. The Gherkin and vector forms are generated from it by a deterministic generator, checked in, and regenerating them gives byte-identical files. The three forms load to identical Case lists.
   3. A shared harness runs each form against `js`, `rust` and `cs` through a command line. The harness holds no judging logic and no behaviour.
   4. Every implementation is run on every Case and the result is recorded as it is: the first run of each implementation, kept unedited, and its final run, with the difference between them listed. A RED, UNKNOWN or uncovered Case in either run is a recorded result, not a failure of the pilot. The specification hash is the same in all records. The pilot is complete when every run is executed and recorded; it does not require any implementation to become GREEN.
   5. Each implementation that has a first run has at least 12 seeded defects. For each, the record says which unchanged Cases caught it or that none did. The same defects are applied to the native `kaal-controls` Cases, and the comparison records every defect that only the native Cases catch, every defect that only the neutral Cases catch, and every defect that neither catches, as coverage gaps. A gap is a finding, not a defect of the pilot.
   6. The comparison of the three forms records measured values (and, where a value could not be obtained, says so and why): first-run RED count of a fresh agent implementing from one form, time to GREEN, loader size, and wall time and process count per run (median of 5).
   7. The record lists what the pilot did not cover and what a capability needs to be run this way.
3. Cases (plain `.test.mjs` in their destination folders, the `C84` and `C87` precedent; they read the checked-in records and specifications and run no Rust, C# or agent in CI):
   - `T440` (`testing/I56`, `F187`): each placed file equals its draft in `interface.md`.
   - `T441` (`testing/F187.1, .2`): the generated forms are byte-identical to a fresh generation from the Markdown, and all three load to the same 10 to 12 Cases, with unique plain ids, a Requirement and a mirror each.
   - `T442` (`testing/F187.3, .4`): a first-run and a final-run record per implementation and form; every Case of the specification has a state in each (GREEN, RED or UNKNOWN, none missing); same specification hash; `impl` set; the first-run records are unchanged after the final run; the harness file contains no reference to a verdict, mode or finding. It does not require GREEN.
   - `T443` (`testing/F187.5`): the mutation record has at least 12 defects per implementation, each with its catching Cases or an explicit `none`, and the native-versus-neutral table including the gaps. It does not require that every defect is caught.
   - `T444` (`testing/F187.6, .7`): the comparison record has every measured field for all three forms and the list of what was not covered.
4. The DO, only after `kaal-controls` and `kaal-testing` are on npmjs (the earlier agreement) and this PLAN is reviewed:
   1. Write the neutral Cases, once, in Markdown, from the Requirements (F34, F39), never from an implementation's output. Write the generator for the Gherkin and vector forms; the generated files are checked in and never edited by hand.
   2. Reuse the spike harness (`run.mjs`, loaders, shared closed-vocabulary check) as the starting point; add step chaining (`$next`) and a single JSON input file for the F39 Cases.
   3. The JavaScript target is the real library called through the existing command line where there is one, and a pilot-owned adapter of a few lines where there is none (F39). The adapter forwards the input and prints the answer and holds no behaviour.
   4. Rust and C# implementations are written by fresh agents given only one specification form and the command-line contract, not the JavaScript source. Each agent's first run is recorded before any correction and kept; a later corrected run is a separate record (see the design question on agent use).
   5. Mutation: at least 12 source-level defects per implementation, and the same defects ported to a copy of the native Cases; the table of who catches what.
   6. Overhead: wall time and process count of each form and implementation, median of 5 runs, with the sandbox noted.
   7. Place `I56`, `F187`, the five Cases and the pilot material, which stays under this Change folder (`pilot/`), and write the records. Nothing is added to `kaal-controls` or to any workflow.
5. The ACT, a normal Testing ACT after the DO: the observed RED of `T440` to `T444` on the PLAN tree (the records and specifications are absent) and their GREEN on the collector, with the comparison read once more. `T440` to `T444` become GREEN when the experiment is executed and recorded, whatever the records say about the implementations.

## Layout the DO places under this Change folder

- `pilot/spec/pilot.spec.md`: the one authoritative specification. `pilot/spec/pilot.feature` and `pilot/spec/pilot.vectors.json`: generated from it, marked as generated, never edited.
- `pilot/harness/`: the shared harness, the three loaders, the generator and the closed-vocabulary check.
- `pilot/impl/js` (adapter only where needed), `pilot/impl/rust`, `pilot/impl/cs`.
- `pilot/records/<impl>.<form>.first.json` and `.final.json`: the first-run and final-run records per implementation and form; `mutation.json`; `comparison.json`.

## Boundary with the other capabilities

- **Controls** owns the capability and its native Cases; this Change changes neither. The Controls contract surface (library, CLI, Skill scripts) is Architecture's call; the pilot only uses the command lines that exist plus one adapter of its own.
- **Testing** owns the harness, the records and the comparison.
- **Engineering** owns the red-list input (C65). The pilot shows a plain-id planned red for one implementation as evidence and changes no list.
- **Hosting** owns operating-system and file-system behaviour; nothing here touches it.
- No workflow, ruleset, schedule, WIRE, publication, dependency or package change. The Rust and C# toolchains are used in the sandbox only; no CI job runs them.

## Design questions

1. **Plain ids.** Proposed: pilot-local `controls/P01` and on, each with `mirrors: controls/T<n>`; the native Cases stay and keep their ids. The alternative (reusing the native id for the neutral Case) hides the pilot from the red lists that today name a runner path. Whether adoption would assign native ids is for a later Change.
2. **Stateful Cases.** Proposed: a Case is a list of steps, and a step may use the `next` of an earlier step as an input (`$1.next`). The alternative, one Case per step with hand-copied values, loses the chain that T1112 exists to prove.
3. **Agent use.** The readability comparison needs fresh agents (three forms, Rust and C#: six runs, each starting with no repository context). That is a cost and is the only use of agents in the pilot. Proposed: the DO runs them, bounded to those six runs and one retry each, and states their token and time cost in the record. The alternative is to compare readability by structure and loader behaviour only, as the assessment did.
4. **Where the pilot material lives.** Proposed: under this Change (`pilot/`), because it is a trial and nothing is adopted. The alternative (a package folder) implies adoption.
5. **Which Cases.** Proposed: M01, M03, M05 (modes), R02, R03, R04, R10 (ratchet comparison), the T1112 sequence, and two of F39 (T1120, T1123); the DO may swap one for a Case that shows a limit.

## Residual risks, kept visible

- Fresh agents are not independent of the specification author's habits, and six runs are a small sample; the record says so.
- A Case that needs files, Git or the operating system (Hosting) is outside the pilot.
- Spike 2's Rust and C# were written with the JavaScript at hand; the pilot removes that, and the result may be worse. A worse result, an implementation that never reaches GREEN, or a form that agents read badly, is reported as measured and is still a complete pilot.
