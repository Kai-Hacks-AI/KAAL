---
id: GAP3
guid: e05bfd50-6dcf-4f5c-ae4f-11c5a869da6d
targets: [5251a14c-8814-411f-8d91-1650cf8c791d]
---

# GAP3 - unplanned

**Targets:** REQ3

**Current (main):** CONTROLS has no planned-RED check; its legacy red-ratchet takes a hand-kept list.

**Target:** FAIL: a RED Case that is not planned fails (finding `unrecorded-red`). A failure established by itself, a Case reported RED and executed, is not masked by an unrelated UNKNOWN Case or an incomplete run.
