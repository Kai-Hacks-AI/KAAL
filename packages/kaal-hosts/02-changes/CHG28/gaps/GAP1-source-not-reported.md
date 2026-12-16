---
id: GAP1
guid: 1f78ae1d-6df7-479d-802a-0abf447a7698
targets: [fbe9afe3-9506-43d2-b89c-9768558a4ca8]
---

# GAP1 - observeProvenance does not report the source commit and the invocation the provenance states

**Current:** Per attestation HOSTS reports the subjects, `bound`, the publisher, `authentic` and `unverified`; the commit and the run the statement names are dropped.

**Target:** Each attestation also reports `source` (`uri`, `commit`, `invocation`) exactly as the statement states it, `null` when it states none.

A declaration only: no status and no Test Case pointer.
