# Requirements

Flat on purpose: they say what must hold, not which component holds it. `12-architecture` places them. Each requirement is its own file with `id` (for people) and `guid` (for machines, minted once, never changed) in its frontmatter; links between elements use the guid.

| Id | Requirement | Verified by |
|---|---|---|
| [REQ1](REQ1.md) | Every outcome of a run is observed: pass, fail, skip, todo, load failure, crash, empty file and early exit. | One fixture per outcome, each with the expected observation. |
| [REQ2](REQ2.md) | Each observed test is GREEN, RED or UNKNOWN. RED means a failed assertion and nothing else. | Fixtures: assertion fail is RED; thrown error, skip, todo and timeout are UNKNOWN. |
| [REQ3](REQ3.md) | Execution completeness is reported apart from test outcomes. An incomplete run is never taken as a pass, and a failed assertion observed before the interruption stays RED. The interruption itself is never a RED test. | Fixtures: load failure, crash, empty and early exit report `complete: false` and no invented test. A mixed fixture, an assertion failure and then a crash, reports that RED and `complete: false`. |
| [REQ4](REQ4.md) | Any ordinary test file works, with no KAAL markup in it. This includes `.ts` test files. | The same fixtures are plain `node:test` files, `.mjs` and `.ts`, with no KAAL import or comment. |
| [REQ5](REQ5.md) | The agent is guided: it reads the observation correctly, and UNKNOWN or incomplete is never taken as a pass. | An eval of the Skill, with and without it. |
| [REQ6](REQ6.md) | A Case declares its own id and the target or targets it verifies, so that a Case knows what it tests. | A fixture Case with leading frontmatter is read by the tracer without being executed, and its `verifies` guids are returned. |
| [REQ7](REQ7.md) | For any target, report which Cases verify it and the GREEN, RED or UNKNOWN of each. | A fixture with one target and two Cases reports both Cases and their observed outcomes. |
| [REQ8](REQ8.md) | Report as facts the targets that no Case verifies, and the links that point to no target. | A fixture with an unverified target and a dangling guid reports each, and no verdict. |
| [REQ9](REQ9.md) | The trace gives each Case's guid and its GREEN, RED or UNKNOWN, so a consumer's Observer interface is met. A Case that crashed or was not observed is UNKNOWN. | A fixture of a GREEN, a RED and a crashing Case, traced with `--run`, fits the Observer shape as the consumer declares it, held as a fixture and never imported. |
| [REQ10](REQ10.md) | kaal-tests owns the test model: TC Test Case, TS Test Suite, TP Test Plan, TF Test Fixture and TR Test Run, with TP n:m TS n:m TC and TF and TR at any level. For rc0 a Case has `id: TC<n>`, `guid` and `verifies`. | Fixture ids `TC1`, `TC2`, `TC12` are accepted; the trace lists non-conforming and repeated ids as facts, with no verdict. |
| [NFR1](NFR1.md) | Observe only: no verdict, no enforcement, no Git or GitHub. The trace is observation too: it says which Cases verify a target and what each observed, never whether the target is met. Interpretation is for a Judge. | Review of the report and trace fields; no verdict or `met` field exists. |
| [NFR2](NFR2.md) | The report shape, trace included, is versioned. | Output carries a `schema` value; a Case pins its fields. |
| [NFR3](NFR3.md) | Nothing depends on kaal-tests, and it depends on no other KAAL package. | `package.json` has no `main`, `exports` or KAAL dependency. |
| [NFR4](NFR4.md) | Deterministic: the same input gives the same report and trace. | Two runs of one fixture give identical output (order sorted, durations left out). |
| [NFR5](NFR5.md) | Nothing is invented: what is missing is UNKNOWN. | A crash fixture yields no test it did not observe. |
| [NFR6](NFR6.md) | Source and Cases use erasable TypeScript syntax only (no enums, namespaces or parameter properties), so Node >=24 runs them directly. | A unit test scans `13-source` and the Cases for non-erasable syntax. |
