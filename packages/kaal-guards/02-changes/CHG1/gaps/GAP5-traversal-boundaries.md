---
id: GAP5
guid: e32d8e9d-560d-4fa4-a70c-c6d71f74ff65
targets: [78b5b230-6097-406c-8f63-4e0573dbf23a]
---

# GAP5 - traversal excludes dependencies and generated artifacts

**Targets:** REQ5

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** Traversal has stated boundaries: `node_modules`, `.git`, `dist` and other generated or installed folders are not scanned. The report lists the folders it skipped as facts, so an unintended declaration is neither run nor hidden.
