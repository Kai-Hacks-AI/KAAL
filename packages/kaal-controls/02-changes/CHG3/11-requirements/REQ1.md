---
id: REQ1
guid: 5c25d821-b4a1-44dd-bb0a-2c3fa19e314b
---

The planned RED is derived, never listed by hand. A Case is planned when an open Change (a Change folder under the rule's `changes`) added or targets it: it verifies a gap or a block of that Change, or it verifies a target (intent, functional or non-functional requirement, architecture, or any other target) that a gap of that Change names in `targets`. Closing the Change, so that its folder is gone, makes the same RED an unplanned finding.

**Verified by:** `test-cases/REQ1-derived.test.ts`.
