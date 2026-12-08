---
id: GAP2
guid: d09f4a63-1e7b-4825-b3c8-5a0e6d7f1c94
targets: [e3b81c07-5d29-4f6a-9a40-2c7d8e0b6f15]
---

# GAP2 - Cases say what they run against

**Current:** No Case says whether it uses a test double.

**Target:** A Case that imports a fixture double declares top-level `target` listing only what it supports (`fake`, `real`); a Case that lists `real` imports no double. Every declared value is valid.
