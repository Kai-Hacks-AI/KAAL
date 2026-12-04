---
id: C4-G3
guid: ecbe41e3-535a-460b-b6b7-02e80de05c65
targets: [6ef75799-2098-4c39-8576-57a237286e62]
---

# G3 - A Case executes and reads nothing else

**Current:** The T2 description says "Pack from the output of T1". The markdown descriptions T1 to T3 and T6 duplicate Cases that their `.test.mjs` already executes.

**Target:** Each Case is one file with `id`, `guid` and `verifies`, stands alone, and names no other Case. T4 and T5 stay as Cases that report UNKNOWN.

A declaration only: no status and no Case pointer.
