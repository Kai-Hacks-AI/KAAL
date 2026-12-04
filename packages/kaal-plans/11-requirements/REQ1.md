---
id: REQ1
guid: af4a1470-50ea-4cbb-8f22-44ad08e7dd06
---

A gap is dumb: it declares only its id, its guid, the current state against the target, and what it targets. It carries no status and no Case pointer. The Case that closes it verifies it by guid and carries the pass criterion.

**Verified by:** P1 on a fixture with a gap that no Case verifies.
