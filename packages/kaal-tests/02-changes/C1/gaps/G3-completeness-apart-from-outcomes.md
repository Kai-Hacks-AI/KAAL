# G3 - completeness apart from outcomes

**Serves:** REQ3

**Current (main):** A file that does not load exits non-zero like a failed test. Nothing says the run is incomplete, and a RED seen before a crash is not separated from the crash.

**Target:** Execution completeness (`complete`, `problems`) is reported apart from test outcomes. An incomplete run is never taken as a pass. A failed assertion observed before the interruption stays RED. The interruption is never a RED test and no result is invented.

**RED Case (turns GREEN when closed):** Load failure, crash, empty and early exit fixtures report `complete: false` and no invented test. A mixed fixture, an assertion failure and then a crash, reports that RED together with `complete: false`.

**Case lives in:** `11-requirements/test-cases/` (tests the target), with its fixtures beside it

**Blocked by:** none
