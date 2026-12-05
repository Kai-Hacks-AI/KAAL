---
id: GAP1
guid: 5c0121bd-f1c8-47cf-a578-507eb4bf3a01
targets: [5c25d821-b4a1-44dd-bb0a-2c3fa19e314b]
---

# GAP1 - derived

**Targets:** REQ1

**Current (main):** CONTROLS has no planned-RED check; its legacy red-ratchet takes a hand-kept list.

**Target:** The planned RED is derived, never listed by hand. A Case is planned when an open Change (a Change folder under the rule's `changes`) added or targets it: it verifies a gap or a block of that Change, or it verifies a target (intent, functional or non-functional requirement, architecture, or any other target) that a gap of that Change names in `targets`. Closing the Change, so that its folder is gone, makes the same RED an unplanned finding.
