---
id: REQ17
guid: ed968060-cf19-46c2-a2da-b32d039791f1
---

`kaal-tests verify <guid> [<package-dir>]` and `kaal-tests verify --record <file>` verify what `observe` observes and print exactly the same versioned Observer report with the same exit code. `observe` remains a temporary alias with identical output through the release candidates and is removed before the stable `0.0.1`. `kaal-tests help` lists the commands: `verify`, `run`, `check-test-cases` and `observe` as the deprecated alias. The report schema is unchanged, `kaal-tests/observer@1`. The report holds no verdict, and the consumer composes and interprets it.
