---
id: GAP3
guid: 955b4a8d-63a6-431c-8cd3-f9bc59f80fb2
targets: [d68e7ee7-b7ef-4345-a7ac-ef50beae971c]
---

# GAP3 - HOSTS reports an unavailable repository or revision as a crash

**Current:** A missing repository, revision or git program surfaces as a thrown error or raw stderr.

**Target:** Each git function reports an unavailable repository, an unknown revision or a missing git program plainly as UNKNOWN, never as success and never as a crash. (GT3)

A declaration only: no status and no Case pointer.
