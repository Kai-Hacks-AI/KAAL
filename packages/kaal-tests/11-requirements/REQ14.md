---
id: REQ14
guid: eb1cb507-3f9d-4dcb-bde5-8279547a2e2b
---

`kaal-tests observe <guid> [<package-dir>]` observes the Case with that guid and prints the versioned Observer report `{ "schema": "kaal-tests/observer@1", "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" }, "complete": true | false }`. A Case that is absent, did not load, crashed or was skipped is UNKNOWN. The report holds facts and no verdict, and a consumer reads it as JSON without importing TESTS.

**Verified by:** Fixture Cases that pass, fail, throw and an unknown guid give GREEN, RED, UNKNOWN and UNKNOWN, with the `schema` value and no verdict field.
