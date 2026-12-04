---
id: REQ1
guid: af4a1470-50ea-4cbb-8f22-44ad08e7dd06
---

A gap is dumb: it declares only its id, its guid, the current state against the target, and `targets`, the guids of what it targets. It carries no status and no Case pointer. Target Cases live in the solution, outlive the Change and verify only targets; change Cases live in the Change and are the only Cases that verify a gap or a block. A gap is open while a target Case for its targets is RED, plus any change Case that verifies it.

**Verified by:** P1 on fixtures with a gap without targets, with a target that does not exist and with a target that no Case checks.
