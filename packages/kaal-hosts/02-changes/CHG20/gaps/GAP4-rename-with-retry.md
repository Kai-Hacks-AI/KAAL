---
id: GAP4
guid: 85221b93-cb3c-431b-a6be-e639f03d00f6
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP4 - HOSTS cannot move an entry safely on Windows

**Current:** Callers rename directly and meet EPERM or EBUSY on Windows.

**Target:** `moveEntry(from, to)` renames within one volume, with the Windows retry, and reports a failure plainly. (OS5)

A declaration only: no status and no Case pointer.
