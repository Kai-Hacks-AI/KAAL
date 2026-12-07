---
id: REQ3
guid: 0a6ceb62-21c2-4115-9b1a-c8c63397ec9d
---

Execution completeness is reported apart from test outcomes. An incomplete run is never taken as a pass, and a failed assertion observed before the interruption stays RED. The interruption itself is never a RED test.

**Verified by:** Fixtures: load failure, crash, empty and early exit report `complete: false` and no invented test. A mixed fixture, an assertion failure and then a crash, reports that RED and `complete: false`.
