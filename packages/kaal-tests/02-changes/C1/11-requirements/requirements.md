# Requirements

Flat on purpose: they say what must hold, not which component holds it. `12-architecture` places them.

| Id | Requirement | Verified by |
|---|---|---|
| REQ1 | Every outcome of a run is observed: pass, fail, skip, todo, load failure, crash, empty file and early exit. | One fixture per outcome, each with the expected observation. |
| REQ2 | Each observed test is GREEN, RED or UNKNOWN. RED means a failed assertion and nothing else. | Fixtures: assertion fail is RED; thrown error, skip, todo and timeout are UNKNOWN. |
| REQ3 | An incomplete run is never RED and never a pass. | Fixtures: load failure, crash, empty and early exit report `complete: false` with no RED and no invented test. |
| REQ4 | Any ordinary test file works, with no KAAL markup in it. | The same fixtures are plain `node:test` files with no KAAL import or comment. |
| REQ5 | The agent is guided: it reads the observation correctly, and UNKNOWN or incomplete is never taken as a pass. | An eval of the Skill, with and without it (waits on P3 and P4). |
| NFR1 | Observe only: no verdict, no enforcement, no Git or GitHub. | Review of the report fields; no verdict field exists. |
| NFR2 | The report shape is versioned. | Output carries a `schema` value; a Case pins its fields. |
| NFR3 | Nothing depends on kaal-tests, and it depends on no other KAAL package. | `package.json` has no `main`, `exports` or KAAL dependency. |
| NFR4 | Deterministic: the same input gives the same report. | Two runs of one fixture give identical reports (order sorted, durations left out). |
| NFR5 | Nothing is invented: what is missing is UNKNOWN. | A crash fixture yields no test it did not observe. |
