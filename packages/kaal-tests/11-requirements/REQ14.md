---
id: REQ14
guid: eb1cb507-3f9d-4dcb-bde5-8279547a2e2b
---

`kaal-tests observe <guid> [<package-dir>]` observes the Case with that guid and prints the versioned Observer report `{ "schema": "kaal-tests/observer@1", "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" }, "complete": true | false }`. A Case that is absent, did not load, crashed or was skipped is UNKNOWN. The outcome is kept apart from `complete`: an assertion failure seen before a crash is RED with `complete` false, and a crash before any reliable outcome is UNKNOWN with `complete` false. The report holds facts and no verdict, and a consumer reads it as JSON without importing TESTS.

**Verified by:** Fixture Cases that pass, fail, throw, fail then crash, exit early and an unknown guid give GREEN, RED, UNKNOWN, RED (not complete), UNKNOWN (not complete) and UNKNOWN, with the `schema` value and no verdict field.
