---
id: GAP3
guid: 4b5604c9-919f-4dd2-a28b-c4c83a551ba2
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP3 - HOSTS cannot make temporary folders or remove trees reliably

**Current:** Callers use mkdtemp, tmpdir and rm themselves and fail on Windows when a handle is briefly held.

**Target:** `makeTempDir(prefix)` creates a unique folder under the system temporary folder; `systemTempDir()` names it; `removeTree(path)` removes a file or tree, forced, and retries on Windows while a handle is held. (OS4)

A declaration only: no status and no Case pointer.
