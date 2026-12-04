---
id: REQ14
guid: eb1cb507-3f9d-4dcb-bde5-8279547a2e2b
---

`kaal-tests observe <guid> [<package-dir>]` observes the Case with that guid and prints the versioned Observer report `{ "schema": "kaal-tests/observer@1", "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" }, "execution": { "<case guid>": "succeeded" | "failed" | "not-run" }, "complete": true | false }`. The report holds two facts apart: the verification outcome in `cases`, and the execution outcome in `execution`. An assertion failure alone is a successful execution with verification RED. A crash is a failed execution: the verification is UNKNOWN if no reliable result was observed, and RED if an assertion failure was already observed. A pass beside a skipped or todo test is UNKNOWN, never GREEN. A Case that is absent is UNKNOWN and not-run, and one that did not load or was skipped is UNKNOWN. Completeness stays separate, and a failed execution is kept explicitly and not only as `complete` false. The report holds facts and no verdict, CONTROLS judges both, and a consumer reads the JSON without importing TESTS.

**Verified by:** Fixture Cases that pass, fail an assertion, throw, fail then crash, exit early and an unknown guid give, in that order: GREEN succeeded, RED succeeded, UNKNOWN failed, RED failed (not complete), UNKNOWN failed (not complete) and UNKNOWN not-run, with the `schema` value and no verdict field.
