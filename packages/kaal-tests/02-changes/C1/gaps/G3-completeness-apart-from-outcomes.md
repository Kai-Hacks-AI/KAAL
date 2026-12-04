---
id: G3
guid: a6295acf-1c09-4418-95ff-20a9aeb38d77
targets: [0a6ceb62-21c2-4115-9b1a-c8c63397ec9d]
---

# G3 - completeness apart from outcomes

**Targets:** REQ3

**Current (main):** A file that does not load exits non-zero like a failed test. Nothing says the run is incomplete, and a RED seen before a crash is not separated from the crash.

**Target:** Execution completeness (`complete`, `problems`) is reported apart from test outcomes. An incomplete run is never taken as a pass. A failed assertion observed before the interruption stays RED. The interruption is never a RED test and no result is invented.
