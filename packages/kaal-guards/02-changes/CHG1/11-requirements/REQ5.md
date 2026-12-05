---
id: REQ5
guid: 78b5b230-6097-406c-8f63-4e0573dbf23a
---

Traversal has stated boundaries: `node_modules`, `.git`, `dist` and other generated or installed folders are not scanned. The report lists the folders it skipped as facts, so an unintended declaration is neither run nor hidden.

**Verified by:** `guards.json` files placed under `node_modules`, `.git` and `dist` do not run and the skipped folders are listed.
