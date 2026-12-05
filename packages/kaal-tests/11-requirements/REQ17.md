---
id: REQ17
guid: ed968060-cf19-46c2-a2da-b32d039791f1
---

`kaal-tests verify <guid> [<package-dir>]` and `kaal-tests verify --record <file>` verify what `observe` observes and print exactly the same versioned Observer report. `verify` exits through the SHARES command contract, which TESTS does not restate: evidence PASS when the report is complete and every Case is GREEN, FAIL when a Case that ran is RED, UNKNOWN when the report is incomplete or a Case is UNKNOWN, and ERROR when the command itself failed. The report still holds no verdict. `observe` remains a temporary alias with the identical report and its former exit status (0 whenever a report is printed), so no existing consumer changes, and is removed before the stable `0.0.1`. `kaal-tests help` comes from the SHARES help facility and lists the commands: `verify`, `run`, `check-test-cases` and `observe` as the deprecated alias. The report schema is unchanged, `kaal-tests/observer@1`. The report holds no verdict, and the consumer composes and interprets it.
